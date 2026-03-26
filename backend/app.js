import express from "express";
import morgan from "morgan";
import connect from "./db/db.js";
import userRoutes from "./routes/user.routes.js";
import roomRoutes from "./routes/room.routes.js";
import friendRoutes from "./routes/friend.routes.js";
import aiRoutes from './routes/ai.routes.js';
import cookieParser from "cookie-parser";
import cors from "cors";
connect();

const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL || true,
    credentials: true
}));
app.use(morgan("dev"))
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.use("/users",userRoutes);
app.use("/rooms",roomRoutes);
app.use("/friends",friendRoutes);
app.use("/ai",aiRoutes);
app.get("/",(req,res)=>{
    res.send("Anonymous chat API is running.");
})

export default app;
