import { validationResult } from "express-validator";
import * as roomService from "../services/room.service.js";

export const createRoomController = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const room = await roomService.createRoom({
      ...req.body,
      createdBy: req.userId,
    });

    return res.status(201).json({ room });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const listRoomsController = async (req, res) => {
  try {
    const rooms = await roomService.listRooms();
    return res.status(200).json({ rooms });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

export const getRoomController = async (req, res) => {
  try {
    const room = await roomService.getRoomById(req.params.roomId);
    return res.status(200).json({ room });
  } catch (error) {
    return res.status(404).json({ error: error.message });
  }
};
