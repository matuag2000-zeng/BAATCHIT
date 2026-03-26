import User from "../models/user.model.js";

export const sanitizeUser = (user) => ({
  _id: user._id,
  email: user.email,
  createdAt: user.createdAt,
});

export const createUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  const hashedPassword = await User.hashPassword(password);

  try {
    const user = await User.create({
      email,
      password: hashedPassword,
    });

    return user;
  } catch (error) {
    if (error.code === 11000) {
      throw new Error("An account with this email already exists");
    }

    throw error;
  }
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new Error("Invalid credentials");
  }

  const isMatch = await user.isValidPassword(password);

  if (!isMatch) {
    throw new Error("Invalid credentials");
  }

  return user;
};

export const getUserById = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

export const resetPasswordByEmail = async ({ email, newPassword }) => {
  if (!email || !newPassword) {
    throw new Error("Email and new password are required");
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw new Error("No account found with this email");
  }

  user.password = await User.hashPassword(newPassword);
  await user.save();

  return sanitizeUser(user);
};
