import { Router } from "express";
import { body } from "express-validator";
import * as friendController from "../controllers/friend.controller.js";
import * as authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware.authUser);

router.get("/", friendController.listFriendsController);
router.get("/requests", friendController.listFriendRequestsController);
router.get("/removed", friendController.listRemovedFriendsController);
router.get("/:friendshipId", friendController.getFriendshipController);
router.patch(
  "/:friendshipId/respond",
  body("action").isIn(["accept", "reject"]).withMessage("Action must be accept or reject"),
  friendController.respondToRequestController
);
router.patch(
  "/:friendshipId/nickname",
  body("nickname").optional().isLength({ max: 60 }).withMessage("Nickname must be shorter than 60 characters"),
  friendController.renameFriendController
);
router.delete("/:friendshipId", friendController.removeFriendController);
router.delete("/:friendshipId/permanent", friendController.deleteRemovedFriendController);
router.post("/:friendshipId/resend", friendController.resendFriendRequestController);

export default router;
