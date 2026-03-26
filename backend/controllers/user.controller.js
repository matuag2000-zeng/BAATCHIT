import { validationResult } from "express-validator";
import redisClient from "../services/redis.service.js";
import * as userService from "../services/user.service.js";

const extractToken = (req) => {
  const authHeader = req.headers.authorization;

  if (req.cookies?.token) {
    return req.cookies.token;
  }

  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }

  return null;
};

export const registerUserController = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const user = await userService.createUser(req.body);
    const token = user.generateJWT();

    return res.status(201).json({
      user: userService.sanitizeUser(user),
      token,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const loginUserController = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const user = await userService.loginUser(req.body);
    const token = user.generateJWT();

    return res.status(200).json({
      user: userService.sanitizeUser(user),
      token,
    });
  } catch (error) {
    return res.status(401).json({ error: error.message });
  }
};

export const profileController = async (req, res) => {
  try {
    const user = await userService.getUserById(req.userId);
    return res.status(200).json({ user: userService.sanitizeUser(user) });
  } catch (error) {
    return res.status(404).json({ error: error.message });
  }
};

export const logoutUserController = async (req, res) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({ error: "Unauthorized user" });
    }

    try {
      await redisClient.set(token, "logout", "EX", 60 * 60 * 24);
    } catch (redisError) {
      console.log("Redis logout blacklist skipped:", redisError.message);
    }

    res.clearCookie("token");
    return res.status(200).json({ message: "Successfully logged out" });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const resetPasswordController = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const user = await userService.resetPasswordByEmail({
      email: req.body.email,
      newPassword: req.body.newPassword,
    });

    return res.status(200).json({
      message: "Password updated successfully. Please login with your new password.",
      user,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};
