import User from "../models/User.js";
import {
  userRegisterSchema,
  userLoginSchema,
} from "../validators/userValidator.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export const registerUser = async (req, res, next) => {
  try {
    const { error } = userRegisterSchema.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      error.status = 400;
      throw error;
    }
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      const error = new Error("User already registerd with this email!");
      error.status = 400;
      throw error;
    }

    const hashed = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashed,
    });

    const savedUser = await newUser.save();
    res.status(201).json({
      message: "User registered",
    });
  } catch (err) {
    next(err);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { error } = userLoginSchema.validate(req.body, {
      abortEarly: false,
    });
    if (error) {
      error.status = 400;
      throw error;
    }
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      const error = new Error("Invalid email or password");
      error.status = 400;
      throw error;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const error = new Error("Invalid email or password");
      error.status = 400;
      throw error;
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password"); // do NOT send password
    res.json({
      users,
    });
  } catch (err) {
    next(err);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const { role } = req.body;

    if (!["admin", "user"].includes(role)) {
      const error = new Error("Invalid role value");
      error.status = 400;
      throw error;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select("-password");

    if (!user) {
      const error = new Error("User not found");
      error.status = 404;
      throw error;
    }

    res.json({
      message: "User role updated",
      user,
    });
  } catch (err) {
    next(err);
  }
};
