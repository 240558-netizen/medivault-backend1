import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// 🔹 Generate Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// 🔹 Register User
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, cnic } = req.body;

    // 1. Check if user exists by Email OR CNIC
    // Kyunke CNIC unique hona chahiye, isliye dono check karna zaroori hai
    const userExists = await User.findOne({ $or: [{ email }, { cnic }] });
    
    if (userExists) {
      const field = userExists.email === email ? "Email" : "CNIC";
      return res.status(400).json({ message: `${field} already registered` });
    }

    // 2. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Create user (cnic ko yahan add kiya hai)
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      cnic, // <-- Yeh missing tha aapke code mein
    });

    res.status(201).json({
      message: "User registered successfully",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        cnic: user.cnic, // Response mein bhi bhej dein
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔹 Login User
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    res.json({
      message: "Login successful",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        cnic: user.cnic, // Login ke waqt bhi CNIC milna chahiye
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔹 Get Current User
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};