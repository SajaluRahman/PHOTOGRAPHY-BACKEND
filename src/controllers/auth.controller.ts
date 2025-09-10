  import express from "express";
  type Request = express.Request;
  type Response = express.Response;
  import User, { type IUser } from "../models/User.model.js";
  import bcrypt from "bcryptjs";
  import jwt from "jsonwebtoken";

  interface AuthRequest extends Request {
    user?: { id: string };
  }

  // Middleware to verify JWT token
  export const verifyToken = async (req: AuthRequest, res: Response, next: express.NextFunction) => {
    const token = req.headers.authorization?.split(" ")[1]; // Expecting "Bearer <token>"

    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: "JWT_SECRET not set in .env" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET) as { id: string };
      req.user = { id: decoded.id };
      next();
    } catch (error) {
      console.error("Token verification error:", error);
      res.status(401).json({ error: "Invalid or expired token" });
    }
  };

  export const register = async (req: Request, res: Response) => {
    try {
      const { name, phone, email, password } = req.body;
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = new User({ name, phone, email, password: hashedPassword });
      await user.save();
      res.json({ message: "User registered successfully" });
    } catch (error) {
      console.error("Register error:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  };

  export const login = async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });

      if (!user) return res.status(400).json({ error: "User not found" });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

      if (!process.env.JWT_SECRET) {
        return res.status(500).json({ error: "JWT_SECRET not set in .env" });
      }

      const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({
        message: "Login successful",
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  };

  export const updateUser = async (req: AuthRequest, res: Response) => {
    try {
      const { name, phone, email, password } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Prepare update object
      const updates: Partial<IUser> = {};
      if (name) updates.name = name;
      if (phone) updates.phone = phone;
      if (email) {
        // Check if new email is already taken by another user
        const existingUser = await User.findOne({ email, _id: { $ne: userId } });
        if (existingUser) {
          return res.status(400).json({ error: "Email already in use" });
        }
        updates.email = email;
      }
      if (password) updates.password = await bcrypt.hash(password, 10);

      // Update user
      const updatedUser = await User.findByIdAndUpdate(userId, updates, {
        new: true,
        runValidators: true,
      });

      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({
        message: "User updated successfully",
        user: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
        },
      });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ error: "User update failed" });
    }
  };