import "dotenv/config";
import http from "http";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import app from "./app.js";
import connect from "./db/db.js";
import Room from "./models/room.model.js";
import Friendship from "./models/friendship.model.js";
import { generateResult } from "./services/ai.service.js";
import {
  sendFriendRequest,
} from "./services/friend.service.js";
import {
  findParticipantByAlias,
  joinRoom,
  leaveRoom,
  listPublicParticipants,
} from "./services/presence.service.js";
import redisClient from "./services/redis.service.js";
import { setSocketServer } from "./services/socket.service.js";

const port = process.env.PORT || 3000;
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST"],
  },
});

setSocketServer(io);

const extractSocketToken = (socket) => {
  const authHeader = socket.handshake.headers.authorization;

  if (socket.handshake.auth?.token) {
    return socket.handshake.auth.token;
  }

  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }

  return null;
};

io.use(async (socket, next) => {
  try {
    const token = extractSocketToken(socket);

    if (!token) {
      return next(new Error("Authentication required"));
    }

    try {
      const isBlacklisted = await redisClient.get(token);
      if (isBlacklisted) {
        return next(new Error("Session expired"));
      }
    } catch (redisError) {
      console.log("Redis socket blacklist skipped:", redisError.message);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.data.userId = decoded.userId;
    socket.data.email = decoded.email;
    socket.join(`user:${decoded.userId}`);
    return next();
  } catch (error) {
    return next(new Error("Authentication failed"));
  }
});

const broadcastParticipants = (roomId, currentUserId = null) => {
  io.to(roomId).emit("participants:update", listPublicParticipants(roomId, currentUserId));
};

io.on("connection", (socket) => {
  socket.on("join-room", async ({ roomId }, callback = () => {}) => {
    try {
      const room = await Room.findById(roomId).lean();

      if (!room) {
        throw new Error("Room not found");
      }

      if (socket.data.roomId) {
        const previousRoomId = socket.data.roomId;
        socket.leave(socket.data.roomId);
        leaveRoom(socket.id);
        io.to(previousRoomId).emit("participants:update", listPublicParticipants(previousRoomId));
      }

      const participant = joinRoom({
        roomId: room._id.toString(),
        userId: socket.data.userId,
        socketId: socket.id,
      });

      socket.data.roomId = room._id.toString();
      socket.data.alias = participant.alias;
      socket.join(socket.data.roomId);

      const participants = listPublicParticipants(socket.data.roomId, socket.data.userId);

      callback({
        ok: true,
        room: {
          _id: room._id,
          name: room.name,
          topic: room.topic,
        },
        selfAlias: participant.alias,
        participants,
      });

      io.to(socket.data.roomId).emit("participants:update", participants);
      socket.to(socket.data.roomId).emit("system-message", {
        id: crypto.randomUUID(),
        content: `${participant.alias} joined the room`,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      callback({ ok: false, error: error.message });
    }
  });

  socket.on("chat-message", ({ content }, callback = () => {}) => {
    const handleMessage = async () => {
      const trimmedContent = content?.trim();

      if (!socket.data.roomId || !socket.data.alias) {
        throw new Error("Join a room before sending messages");
      }

      if (!trimmedContent) {
        throw new Error("Message cannot be empty");
      }

      const payload = {
        id: crypto.randomUUID(),
        alias: socket.data.alias,
        content: trimmedContent,
        createdAt: new Date().toISOString(),
      };

      io.to(socket.data.roomId).emit("chat-message", payload);

      if (trimmedContent.toLowerCase().includes("@ai")) {
        const prompt = trimmedContent.replace(/@ai/gi, "").trim();

        if (!prompt) {
          io.to(socket.data.roomId).emit("chat-message", {
            id: crypto.randomUUID(),
            alias: "assistant_ai",
            content: "Please add a prompt after @ai so I know what to answer.",
            createdAt: new Date().toISOString(),
          });
          callback({ ok: true });
          return;
        }

        try {
          const aiResult = await generateResult(prompt);

          io.to(socket.data.roomId).emit("chat-message", {
            id: crypto.randomUUID(),
            alias: "assistant_ai",
            content: aiResult,
            createdAt: new Date().toISOString(),
          });
        } catch (aiError) {
          io.to(socket.data.roomId).emit("chat-message", {
            id: crypto.randomUUID(),
            alias: "assistant_ai",
            content: aiError.message || "AI response generate nahi ho paya.",
            createdAt: new Date().toISOString(),
          });
        }
      }

      callback({ ok: true });

    };

    handleMessage().catch((error) => {
      callback({ ok: false, error: error.message });
    });
  });

  socket.on("send-friend-request", async ({ targetAlias }, callback = () => {}) => {
    try {
      if (!socket.data.roomId || !socket.data.alias) {
        throw new Error("Join a room before sending friend requests");
      }

      const targetParticipant = findParticipantByAlias(socket.data.roomId, targetAlias);

      if (!targetParticipant) {
        throw new Error("Participant not found in this room");
      }

      const friendship = await sendFriendRequest({
        requesterId: socket.data.userId,
        recipientId: targetParticipant.userId,
        roomId: socket.data.roomId,
        requesterFriendName: targetParticipant.alias,
        recipientFriendName: socket.data.alias,
      });

      io.to(`user:${targetParticipant.userId}`).emit("friend-request:created", {
        friendshipId: friendship._id,
        alias: socket.data.alias,
        roomId: socket.data.roomId,
      });

      callback({
        ok: true,
        message: `Friend request sent to ${targetParticipant.alias}`,
      });
    } catch (error) {
      callback({ ok: false, error: error.message });
    }
  });

  socket.on("join-private-chat", async ({ friendshipId }, callback = () => {}) => {
    try {
      const friendship = await Friendship.findById(friendshipId).lean();

      if (!friendship) {
        throw new Error("Friendship not found");
      }

      const isParticipant =
        friendship.requester.toString() === socket.data.userId ||
        friendship.recipient.toString() === socket.data.userId;

      if (!isParticipant) {
        throw new Error("You are not allowed to open this chat");
      }

      if (friendship.status !== "accepted") {
        throw new Error("Private chat is available only for accepted friends");
      }

      const privateChannel = `friendship:${friendshipId}`;
      socket.join(privateChannel);
      socket.data.privateFriendshipId = friendshipId;

      socket.to(privateChannel).emit("private-system-message", {
        id: crypto.randomUUID(),
        content: "Your friend entered the private chat.",
        createdAt: new Date().toISOString(),
      });

      callback({ ok: true });
    } catch (error) {
      callback({ ok: false, error: error.message });
    }
  });

  socket.on("send-private-chat-invite", async ({ friendshipId }, callback = () => {}) => {
    try {
      const friendship = await Friendship.findById(friendshipId).lean();

      if (!friendship) {
        throw new Error("Friendship not found");
      }

      const isRequester = friendship.requester.toString() === socket.data.userId;
      const isRecipient = friendship.recipient.toString() === socket.data.userId;

      if (!isRequester && !isRecipient) {
        throw new Error("You are not allowed to invite in this chat");
      }

      if (friendship.status !== "accepted") {
        throw new Error("Private invite is available only for accepted friends");
      }

      const otherUserId = isRequester
        ? friendship.recipient.toString()
        : friendship.requester.toString();

      const senderAlias = isRequester
        ? friendship.recipientFriendName
        : friendship.requesterFriendName;

      io.to(`user:${otherUserId}`).emit("private-chat:invite", {
        friendshipId,
        alias: senderAlias,
        message: `${senderAlias} is inviting you to a private chat.`,
      });

      callback({ ok: true, message: "Private chat invite sent" });
    } catch (error) {
      callback({ ok: false, error: error.message });
    }
  });

  socket.on("leave-private-chat", ({ friendshipId }, callback = () => {}) => {
    try {
      const activeFriendshipId = friendshipId || socket.data.privateFriendshipId;

      if (!activeFriendshipId) {
        callback({ ok: true });
        return;
      }

      const privateChannel = `friendship:${activeFriendshipId}`;
      socket.leave(privateChannel);
      socket.to(privateChannel).emit("private-system-message", {
        id: crypto.randomUUID(),
        content: "Your friend left the private chat.",
        createdAt: new Date().toISOString(),
      });
      socket.data.privateFriendshipId = null;

      callback({ ok: true });
    } catch (error) {
      callback({ ok: false, error: error.message });
    }
  });

  socket.on("private-message", async ({ friendshipId, content }, callback = () => {}) => {
    try {
      const trimmedContent = content?.trim();

      if (!trimmedContent) {
        throw new Error("Message cannot be empty");
      }

      const friendship = await Friendship.findById(friendshipId).lean();

      if (!friendship) {
        throw new Error("Friendship not found");
      }

      const isRequester = friendship.requester.toString() === socket.data.userId;
      const isRecipient = friendship.recipient.toString() === socket.data.userId;

      if (!isRequester && !isRecipient) {
        throw new Error("You are not allowed to send messages in this chat");
      }

      if (friendship.status !== "accepted") {
        throw new Error("Private chat is available only for accepted friends");
      }

      const privateChannel = `friendship:${friendshipId}`;
      const alias = isRequester
        ? friendship.recipientFriendName
        : friendship.requesterFriendName;

      io.to(privateChannel).emit("private-message", {
        id: crypto.randomUUID(),
        friendshipId,
        senderId: socket.data.userId,
        alias,
        content: trimmedContent,
        createdAt: new Date().toISOString(),
      });

      if (trimmedContent.toLowerCase().includes("@ai")) {
        const prompt = trimmedContent.replace(/@ai/gi, "").trim();

        if (!prompt) {
          io.to(privateChannel).emit("private-message", {
            id: crypto.randomUUID(),
            friendshipId,
            senderId: "assistant_ai",
            alias: "assistant_ai",
            content: "Please add a prompt after @ai so I know what to answer.",
            createdAt: new Date().toISOString(),
          });
          callback({ ok: true });
          return;
        }

        try {
          const aiResult = await generateResult(prompt);

          io.to(privateChannel).emit("private-message", {
            id: crypto.randomUUID(),
            friendshipId,
            senderId: "assistant_ai",
            alias: "assistant_ai",
            content: aiResult,
            createdAt: new Date().toISOString(),
          });
        } catch (aiError) {
          io.to(privateChannel).emit("private-message", {
            id: crypto.randomUUID(),
            friendshipId,
            senderId: "assistant_ai",
            alias: "assistant_ai",
            content: aiError.message || "AI response generate nahi ho paya.",
            createdAt: new Date().toISOString(),
          });
        }
      }

      callback({ ok: true });
    } catch (error) {
      callback({ ok: false, error: error.message });
    }
  });

  socket.on("disconnect", () => {
    if (socket.data.privateFriendshipId) {
      const privateChannel = `friendship:${socket.data.privateFriendshipId}`;

      socket.to(privateChannel).emit("private-system-message", {
        id: crypto.randomUUID(),
        content: "Your friend left the private chat.",
        createdAt: new Date().toISOString(),
      });
    }

    const result = leaveRoom(socket.id);

    if (!result) {
      return;
    }

    socket.to(result.roomId).emit("system-message", {
      id: crypto.randomUUID(),
      content: `${result.participant.alias} left the room`,
      createdAt: new Date().toISOString(),
    });

    broadcastParticipants(result.roomId);
  });
});

const startServer = async () => {
  try {
    await connect();

    server.listen(port, () => {
      console.log(`server is running on port ${port}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};

startServer();
