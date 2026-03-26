import { Router } from "express";
import { body } from "express-validator";
import * as roomController from "../controllers/room.controller.js";
import * as authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware.authUser);

router.get("/", roomController.listRoomsController);
router.get("/:roomId", roomController.getRoomController);
router.post(
  "/",
  body("name").isLength({ min: 3 }).withMessage("Room name must be at least 3 characters long"),
  body("topic").optional().isLength({ max: 240 }).withMessage("Topic must be shorter than 240 characters"),
  roomController.createRoomController
);

export default router;
