import mongoose from "mongoose";

const friendshipSchema = new mongoose.Schema(
  {
    pairKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "room",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "removed"],
      default: "pending",
      index: true,
    },
    requesterFriendName: {
      type: String,
      required: true,
      trim: true,
    },
    recipientFriendName: {
      type: String,
      required: true,
      trim: true,
    },
    requesterNote: {
      type: String,
      trim: true,
      maxlength: [60, "Private nickname must not be longer than 60 characters"],
      default: "",
    },
    recipientNote: {
      type: String,
      trim: true,
      maxlength: [60, "Private nickname must not be longer than 60 characters"],
      default: "",
    },
    removedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Friendship = mongoose.model("friendship", friendshipSchema);

export default Friendship;
