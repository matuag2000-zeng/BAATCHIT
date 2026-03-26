import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [6, "Email must be at least 6 characters long"],
      maxlength: [120, "Email must not be longer than 120 characters"],
    },
    password: {
      type: String,
      required: true,
      select: false,
      minlength: [4, "Password must be at least 4 characters long"],
    },
  },
  {
    timestamps: true,
  }
);

userSchema.statics.hashPassword = async function hashPassword(password) {
  return bcrypt.hash(password, 10);
};

userSchema.methods.isValidPassword = async function isValidPassword(password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.generateJWT = function generateJWT() {
  return jwt.sign(
    {
      userId: this._id.toString(),
      email: this.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: "24h" }
  );
};

const User = mongoose.model("user", userSchema);

export default User;
