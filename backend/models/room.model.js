import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      minlength: [3, "Room name must be at least 3 characters long"],
      maxlength: [60, "Room name must not be longer than 60 characters"],
    },
    topic: {
      type: String,
      trim: true,
      maxlength: [240, "Topic must not be longer than 240 characters"],
      default: "",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Room = mongoose.model("room", roomSchema);

export default Room;
