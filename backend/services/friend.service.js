import mongoose from "mongoose";
import Friendship from "../models/friendship.model.js";

const buildPairKey = (leftId, rightId) =>
  [leftId.toString(), rightId.toString()].sort().join(":");

const isRequesterView = (friendship, userId) =>
  friendship.requester.toString() === userId.toString();

const serializeFriendship = (friendship, userId) => {
  const requesterView = isRequesterView(friendship, userId);

  return {
    _id: friendship._id,
    status: friendship.status,
    room: friendship.room
      ? {
          _id: friendship.room._id,
          name: friendship.room.name,
        }
      : null,
    friendLabel: requesterView
      ? friendship.requesterFriendName
      : friendship.recipientFriendName,
    privateNickname: requesterView
      ? friendship.requesterNote
      : friendship.recipientNote,
    direction:
      friendship.requestedBy.toString() === userId.toString() ? "outgoing" : "incoming",
    canSendAgain: friendship.status === "removed",
    createdAt: friendship.createdAt,
    updatedAt: friendship.updatedAt,
  };
};

export const sendFriendRequest = async ({
  requesterId,
  recipientId,
  roomId,
  requesterFriendName,
  recipientFriendName,
}) => {
  if (!mongoose.Types.ObjectId.isValid(requesterId) || !mongoose.Types.ObjectId.isValid(recipientId)) {
    throw new Error("Invalid user id");
  }

  if (!mongoose.Types.ObjectId.isValid(roomId)) {
    throw new Error("Invalid room id");
  }

  if (requesterId.toString() === recipientId.toString()) {
    throw new Error("You cannot send a friend request to yourself");
  }

  const pairKey = buildPairKey(requesterId, recipientId);
  const existingFriendship = await Friendship.findOne({ pairKey });

  if (existingFriendship?.status === "accepted") {
    throw new Error("You are already friends");
  }

  if (existingFriendship?.status === "pending") {
    throw new Error("Friend request already pending");
  }

  if (existingFriendship) {
    existingFriendship.requester = requesterId;
    existingFriendship.recipient = recipientId;
    existingFriendship.requestedBy = requesterId;
    existingFriendship.room = roomId;
    existingFriendship.status = "pending";
    existingFriendship.requesterFriendName = requesterFriendName;
    existingFriendship.recipientFriendName = recipientFriendName;
    existingFriendship.requesterNote = "";
    existingFriendship.recipientNote = "";
    existingFriendship.removedBy = null;
    await existingFriendship.save();
    return existingFriendship;
  }

  return Friendship.create({
    pairKey,
    requester: requesterId,
    recipient: recipientId,
    requestedBy: requesterId,
    room: roomId,
    requesterFriendName,
    recipientFriendName,
  });
};

export const listFriendsForUser = async (userId) => {
  const friendships = await Friendship.find({
    status: "accepted",
    $or: [{ requester: userId }, { recipient: userId }],
  })
    .populate("room", "name")
    .sort({ updatedAt: -1 });

  return friendships.map((friendship) => serializeFriendship(friendship, userId));
};

export const listRequestsForUser = async (userId) => {
  const friendships = await Friendship.find({
    status: "pending",
    $or: [{ requester: userId }, { recipient: userId }],
  })
    .populate("room", "name")
    .sort({ createdAt: -1 });

  return friendships.map((friendship) => serializeFriendship(friendship, userId));
};

export const listRemovedFriendsForUser = async (userId) => {
  const friendships = await Friendship.find({
    status: "removed",
    $or: [{ requester: userId }, { recipient: userId }],
  })
    .populate("room", "name")
    .sort({ updatedAt: -1 });

  return friendships.map((friendship) => serializeFriendship(friendship, userId));
};

export const getAcceptedFriendshipForUser = async ({ friendshipId, userId }) => {
  const friendship = await Friendship.findById(friendshipId).populate("room", "name");

  if (!friendship) {
    throw new Error("Friendship not found");
  }

  const isRequester = friendship.requester.toString() === userId.toString();
  const isRecipient = friendship.recipient.toString() === userId.toString();

  if (!isRequester && !isRecipient) {
    throw new Error("You are not allowed to access this friendship");
  }

  if (friendship.status !== "accepted") {
    throw new Error("Private chat is available only for accepted friends");
  }

  return serializeFriendship(friendship, userId);
};

export const respondToRequest = async ({ friendshipId, userId, action }) => {
  if (!["accept", "reject"].includes(action)) {
    throw new Error("Invalid action");
  }

  const friendship = await Friendship.findById(friendshipId).populate("room", "name");

  if (!friendship) {
    throw new Error("Friend request not found");
  }

  if (friendship.recipient.toString() !== userId.toString()) {
    throw new Error("Only the recipient can respond to this request");
  }

  if (friendship.status !== "pending") {
    throw new Error("This request has already been handled");
  }

  friendship.status = action === "accept" ? "accepted" : "rejected";
  await friendship.save();

  return serializeFriendship(friendship, userId);
};

export const renameFriendForUser = async ({ friendshipId, userId, nickname }) => {
  const friendship = await Friendship.findById(friendshipId).populate("room", "name");

  if (!friendship) {
    throw new Error("Friendship not found");
  }

  if (friendship.status !== "accepted") {
    throw new Error("Only accepted friends can be renamed");
  }

  if (
    friendship.requester.toString() !== userId.toString() &&
    friendship.recipient.toString() !== userId.toString()
  ) {
    throw new Error("You are not allowed to rename this friendship");
  }

  if (friendship.requester.toString() === userId.toString()) {
    friendship.requesterNote = nickname.trim();
  } else {
    friendship.recipientNote = nickname.trim();
  }

  await friendship.save();

  return serializeFriendship(friendship, userId);
};

export const removeFriendForUser = async ({ friendshipId, userId }) => {
  const friendship = await Friendship.findById(friendshipId).populate("room", "name");

  if (!friendship) {
    throw new Error("Friendship not found");
  }

  const isRequester = friendship.requester.toString() === userId.toString();
  const isRecipient = friendship.recipient.toString() === userId.toString();

  if (!isRequester && !isRecipient) {
    throw new Error("You are not allowed to remove this friendship");
  }

  const otherUserId = isRequester
    ? friendship.recipient.toString()
    : friendship.requester.toString();

  const removedFriendLabel = isRequester
    ? friendship.requesterFriendName
    : friendship.recipientFriendName;

  const otherSideLabel = isRequester
    ? friendship.recipientFriendName
    : friendship.requesterFriendName;

  const room = friendship.room
    ? {
        _id: friendship.room._id,
        name: friendship.room.name,
      }
    : null;

  friendship.status = "removed";
  friendship.removedBy = userId;
  friendship.requesterNote = "";
  friendship.recipientNote = "";
  await friendship.save();

  return {
    removedByUserId: userId,
    otherUserId,
    removedFriendLabel,
    otherSideLabel,
    room,
  };
};

export const resendFriendRequest = async ({ friendshipId, userId }) => {
  const friendship = await Friendship.findById(friendshipId).populate("room", "name");

  if (!friendship) {
    throw new Error("Friendship not found");
  }

  const isRequester = friendship.requester.toString() === userId.toString();
  const isRecipient = friendship.recipient.toString() === userId.toString();

  if (!isRequester && !isRecipient) {
    throw new Error("You are not allowed to resend this request");
  }

  if (friendship.status === "accepted") {
    throw new Error("You are already friends");
  }

  const otherUserId = isRequester
    ? friendship.recipient.toString()
    : friendship.requester.toString();

  if (friendship.status === "pending") {
    return {
      friendship: serializeFriendship(friendship, userId),
      otherUserId,
      aliasForOtherUser: isRequester
        ? friendship.recipientFriendName
        : friendship.requesterFriendName,
      room: friendship.room
        ? {
            _id: friendship.room._id,
            name: friendship.room.name,
          }
        : null,
      alreadyPending: true,
    };
  }

  if (isRequester) {
    friendship.requester = userId;
    friendship.recipient = otherUserId;
  } else {
    friendship.requester = userId;
    friendship.recipient = otherUserId;

    const previousRequesterFriendName = friendship.requesterFriendName;
    friendship.requesterFriendName = friendship.recipientFriendName;
    friendship.recipientFriendName = previousRequesterFriendName;
  }

  friendship.status = "pending";
  friendship.requestedBy = userId;
  friendship.removedBy = null;
  friendship.requesterNote = "";
  friendship.recipientNote = "";
  await friendship.save();

  return {
    friendship: serializeFriendship(friendship, userId),
    otherUserId,
    aliasForOtherUser: isRequester
      ? friendship.recipientFriendName
      : friendship.requesterFriendName,
    room: friendship.room
      ? {
          _id: friendship.room._id,
          name: friendship.room.name,
        }
      : null,
    alreadyPending: false,
  };
};

export const deleteRemovedFriendForUser = async ({ friendshipId, userId }) => {
  const friendship = await Friendship.findById(friendshipId);

  if (!friendship) {
    throw new Error("Friendship not found");
  }

  const isRequester = friendship.requester.toString() === userId.toString();
  const isRecipient = friendship.recipient.toString() === userId.toString();

  if (!isRequester && !isRecipient) {
    throw new Error("You are not allowed to delete this friendship");
  }

  if (friendship.status !== "removed") {
    throw new Error("Only removed friends can be deleted permanently");
  }

  await Friendship.deleteOne({ _id: friendshipId });

  return {
    friendshipId: friendship._id.toString(),
  };
};
