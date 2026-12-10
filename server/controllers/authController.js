import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      res.status(400);
      throw new Error("Name, email, and password are required");
    }

    if (password.length < 6) {
      res.status(400);
      throw new Error("Password must be at least 6 characters");
    }

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      res.status(400);
      throw new Error("User already exists");
    }

    // Never allow self-assigning admin role via public registration
    const user = await User.create({ name, email, password, role: "user" });

    const token = generateToken(user._id, user.role);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      res.status(400);
      throw new Error("Email and password are required");
    }

    const user = await User.findByEmail(email);
    if (!user) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    if (user.isActive === false) {
      res.status(403);
      throw new Error("Account is deactivated. Please contact support.");
    }

    const isMatch = await User.comparePassword(password, user.password);
    if (!isMatch) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    const token = generateToken(user._id, user.role);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res) => {
  res.cookie("token", "", { httpOnly: true, expires: new Date(0) });
  res.json({ message: "Logged out successfully" });
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    if (req.body.password && req.body.password.length < 6) {
      res.status(400);
      throw new Error("Password must be at least 6 characters");
    }

    const updatedUser = await User.updateById(req.user._id, {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      address: req.body.address,
      password: req.body.password,
    });

    if (!updatedUser) {
      res.status(404);
      throw new Error("User not found");
    }

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      phone: updatedUser.phone,
      address: updatedUser.address,
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email?.trim()) {
      res.status(400);
      throw new Error("Email is required");
    }

    const resetToken = await User.createResetToken(email);
    if (!resetToken) {
      // Do not leak whether email exists
      return res.json({
        message: "If an account with that email exists, a reset token has been generated.",
      });
    }

    res.json({
      message: "Password reset token generated (valid for 15 minutes).",
      resetToken: process.env.NODE_ENV === "production" ? undefined : resetToken,
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      res.status(400);
      throw new Error("Reset token and new password are required");
    }
    if (password.length < 6) {
      res.status(400);
      throw new Error("Password must be at least 6 characters");
    }

    const user = await User.resetPasswordWithToken(token, password);
    if (!user) {
      res.status(400);
      throw new Error("Invalid or expired reset token");
    }

    res.json({ message: "Password reset successful. You can now sign in." });
  } catch (error) {
    next(error);
  }
};
