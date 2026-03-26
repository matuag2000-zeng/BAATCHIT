import userModel from "../models/user.model.js";
import * as userService from "../services/user.service.js";
import { validationResult } from "express-validator";
import redisClient from "../services/redis.service.js";

const extractToken = (req) => {
    const authHeader = req.headers.authorization;

    if (req.cookies?.token) {
        return req.cookies.token;
    }

    if (authHeader?.startsWith('Bearer ')) {
        return authHeader.split(' ')[1];
    }

    return null;
};

export const createUserController = async (req,res)=>{
    const errors = validationResult(req);
    
    if(!errors.isEmpty()){
        return res.status(400).json({errors: errors.array() });
    }
    try{
        const user = await userService.createUser(req.body);
        const token = await user.generateJWT();
        delete user._doc.password;
        res.status(201).json({ user , token});
    }
    catch(error){
        res.status(400).send(error.message);
    }
}

export const loginUserController = async (req,res) => {
    const errors = validationResult(req);
    
    if(!errors.isEmpty()){
        return res.status(400).json({errors: errors.array() });
    }
    try{
      const { email, password } = req.body;
      const user = await userModel.findOne({ email }).select('+password');
      if(!user){
        return res.status(401).json({
            errors: 'Invalid credentials'
        });
      }
        const isMatch = await user.isValidPassword(password);
        if (!isMatch) {
            return res.status(401).json({
                errors: 'Invalid credentials'
            });
        }
        const token = await user.generateJWT();
        delete user._doc.password;
        res.status(200).json({ user, token });

    }catch(err){
        res.status(400).send(err.message);
    }
}

export const profileController = async (req, res) => {
    console.log(req.user);

    res.status(200).json({ user: req.user });
}

export const logoutUserController = async (req, res) => {
    try {
        const token = extractToken(req);

        if (!token) {
            return res.status(401).json({ errors: 'Unauthorized User' });
        }

        await redisClient.set(token, 'logout', 'EX', 60 * 60 * 24);
        res.clearCookie('token');
        res.status(200).json({ message: 'Successfully logged out' });
    }catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
}

export const getAllUsersController = async (req, res) => {
    try {
        const loggedInUser = await userModel.findOne({ email: req.user.email });
        if (!loggedInUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        const allUsers = await userService.getAllUsers({userId: loggedInUser._id});
        return res.status(200).json({ users: allUsers });
    }catch(err){
        console.log(err);
        return res.status(400).json({ error: err.message });
    }
}
