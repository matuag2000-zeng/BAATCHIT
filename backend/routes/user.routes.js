import { Router } from "express";
import { body } from "express-validator";
import * as userController from "../controllers/user.controller.js";
import * as authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/register",
  body("email").isEmail().withMessage("Email must be valid"),
  body("password").isLength({ min: 4 }).withMessage("Password must be at least 4 characters long"),
  userController.registerUserController
);

router.post(
  "/login",
  body("email").isEmail().withMessage("Email must be valid"),
  body("password").isLength({ min: 4 }).withMessage("Password must be at least 4 characters long"),
  userController.loginUserController
);

router.post(
  "/reset-password",
  body("email").isEmail().withMessage("Email must be valid"),
  body("newPassword").isLength({ min: 4 }).withMessage("New password must be at least 4 characters long"),
  userController.resetPasswordController
);

router.get("/me", authMiddleware.authUser, userController.profileController);
router.post("/logout", authMiddleware.authUser, userController.logoutUserController);

export default router;
