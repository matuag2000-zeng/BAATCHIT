import dotenv from "dotenv/config.js"
import http from "http";
import app from "./app.js";
import {Server} from 'socket.io';
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import projectModel from "./models/project.model.js";
import { generateResult } from "./services/ai.service.js";

const port = process.env.PORT || 3000;
const server = http.createServer(app);

const io = new Server(server,{
    cors:{
        origin:'*'
    }
});

const extractSocketToken = (socket) => {
    const authHeader = socket.handshake.headers.authorization;

    if (socket.handshake.auth?.token) {
        return socket.handshake.auth.token;
    }

    if (authHeader?.startsWith('Bearer ')) {
        return authHeader.split(' ')[1];
    }

    return null;
};

io.use(async (socket,next)=>{
    try{
        const token = extractSocketToken(socket);
        const projectId = socket.handshake.query.projectId;

        if(!mongoose.Types.ObjectId.isValid(projectId)){
            return next(new Error('Invalid projectId'));
        }
        socket.project = await projectModel.findById(projectId).lean();

        if(!token){
            return next(new Error('Authention error'))
        }

        const decoded = jwt.verify(token,process.env.JWT_SECRET)
        if(!decoded){
            return next(new Error('Authentication error'))
        }

        socket.user = decoded;
        next();

    }catch(err){
        next(err);
    }
})

io.on('connection', socket => {
    socket.roomId =  socket.project._id.toString();
console.log('a user connected');
console.log(socket.project._id.toString())
socket.join(socket.roomId);

socket.on('project-message', async (data)=>{
    try {
        const message = data.message;
        console.log('message' , data)

        const aiIsPresentInMessage = typeof message === 'string' && message.toLowerCase().includes('@ai');
        socket.broadcast.to(socket.roomId).emit('project-message',data);

        if(aiIsPresentInMessage){
            const prompt = message.replace(/@ai/gi, '').trim();

            if (!prompt) {
                io.to(socket.roomId).emit('project-message', {
                    message: 'AI prompt empty hai. `@ai` ke baad message bhejo.',
                    sender: {
                        _id : 'ai',
                        email: 'madat_ke_liye_tayar_bhai'
                    }
                });
                return;
            }

            const result = await generateResult(prompt);
            io.to(socket.roomId).emit('project-message',{
                message: result,
                sender:{
                    _id : 'ai',
                    email: 'madat_ke_liye_tayar_bhai'
                }
            });
        }
    } catch (err) {
        console.error('AI socket error', err);
        io.to(socket.roomId).emit('project-message', {
            message: err.message || 'AI response generate nahi ho paya.',
            sender: {
                _id: 'ai',
                email: 'madat_ke_liye_tayar_bhai'
            }
        });
    }
})
    
  socket.on('disconnect', () => { 
    console.log('user disconnected');
    socket.leave(socket.roomId);
   });
});

server.listen(port,()=>{
    console.log(`server is running ${port}`);
})
