import { validationResult } from "express-validator";
import * as friendService from "../services/friend.service.js";
import { emitToUser } from "../services/socket.service.js";

export const listFriendsController = async (req, res) => {
  try {
    const friends = await friendService.listFriendsForUser(req.userId);
    return res.status(200).json({ friends });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const listFriendRequestsController = async (req, res) => {
  try {
    const requests = await friendService.listRequestsForUser(req.userId);
    return res.status(200).json({ requests });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const listRemovedFriendsController = async (req, res) => {
  try {
    const removed = await friendService.listRemovedFriendsForUser(req.userId);
    return res.status(200).json({ removed });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const getFriendshipController = async (req, res) => {
  try {
    const friendship = await friendService.getAcceptedFriendshipForUser({
      friendshipId: req.params.friendshipId,
      userId: req.userId,
    });

    return res.status(200).json({ friendship });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const respondToRequestController = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const friendship = await friendService.respondToRequest({
      friendshipId: req.params.friendshipId,
      userId: req.userId,
      action: req.body.action,
    });

    return res.status(200).json({ friendship });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const renameFriendController = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const friendship = await friendService.renameFriendForUser({
      friendshipId: req.params.friendshipId,
      userId: req.userId,
      nickname: req.body.nickname || "",
    });

    return res.status(200).json({ friendship });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const removeFriendController = async (req, res) => {
  try {
    const result = await friendService.removeFriendForUser({
      friendshipId: req.params.friendshipId,
      userId: req.userId,
    });

    emitToUser(result.otherUserId, "friendship:removed", {
      friendshipId: req.params.friendshipId,
      room: result.room,
      alias: result.otherSideLabel,
      message: `${result.otherSideLabel} removed this friendship. You can still send a new request later.`,
    });

    return res.status(200).json({
      message: "Friend removed successfully",
      removedFriendLabel: result.removedFriendLabel,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const resendFriendRequestController = async (req, res) => {
  try {
    const result = await friendService.resendFriendRequest({
      friendshipId: req.params.friendshipId,
      userId: req.userId,
    });

    if (!result.alreadyPending) {
      emitToUser(result.otherUserId, "friend-request:created", {
        friendshipId: req.params.friendshipId,
        alias: result.aliasForOtherUser,
        roomId: result.room?._id || null,
      });
    }

    return res.status(200).json({
      message: result.alreadyPending ? "Friend request is already pending" : "Friend request sent again",
      friendship: result.friendship,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const deleteRemovedFriendController = async (req, res) => {
  try {
    const result = await friendService.deleteRemovedFriendForUser({
      friendshipId: req.params.friendshipId,
      userId: req.userId,
    });

    return res.status(200).json({
      message: "Removed friend deleted permanently",
      friendshipId: result.friendshipId,
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};
