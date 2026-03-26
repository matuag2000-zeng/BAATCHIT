import mongoose from "mongoose";
import Room from "../models/room.model.js";
import { getRoomPopulation } from "./presence.service.js";

const serializeRoom = (room) => ({
  _id: room._id,
  name: room.name,
  topic: room.topic,
  createdAt: room.createdAt,
  activeUsers: getRoomPopulation(room._id.toString()),
});

export const createRoom = async ({ name, topic, createdBy }) => {
  if (!name?.trim()) {
    throw new Error("Room name is required");
  }

  if (!createdBy) {
    throw new Error("Creator is required");
  }

  try {
    const room = await Room.create({
      name: name.trim(),
      topic: topic?.trim() || "",
      createdBy,
    });

    return serializeRoom(room);
  } catch (error) {
    if (error.code === 11000) {
      throw new Error("A room with this name already exists");
    }

    throw error;
  }
};

export const listRooms = async () => {
  const rooms = await Room.find().sort({ createdAt: -1 });
  return rooms.map(serializeRoom);
};

export const getRoomById = async (roomId) => {
  if (!mongoose.Types.ObjectId.isValid(roomId)) {
    throw new Error("Invalid room id");
  }

  const room = await Room.findById(roomId);

  if (!room) {
    throw new Error("Room not found");
  }

  return serializeRoom(room);
};
