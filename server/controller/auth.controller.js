const userModel = require("../models/userSchema");
const jwt = require("jsonwebtoken");

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
    },
    process.env.SECRET_KEY,
    {
      expiresIn: "2h",
    },
  );
};

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 2 * 60 * 60 * 1000,
};

const register_user = async (req, res) => {
  try {
    let { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (!process.env.SECRET_KEY) {
      return res.status(500).json({
        success: false,
        message: "SECRET_KEY is not configured.",
      });
    }

    email = email.trim().toLowerCase();
    role = role.trim().toLowerCase();

    const existUser = await userModel.findOne({ email });

    if (existUser) {
      return res.status(409).json({
        success: false,
        message: "User already registered. Please login.",
      });
    }

    // Password automatically hash hoga schema ke pre('save') middleware se
    const newUser = await userModel.create({
      name: name.trim(),
      email,
      password,
      role,
    });

    const token = generateToken(newUser);

    res.cookie("token", token, cookieOptions);

    res.status(201).json({
      success: true,
      message: "User registered successfully.",
      token,
      user: newUser,
    });
  } catch (error) {
    console.error(error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const login_user = async (req, res) => {
  try {
    let { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Email, password and role are required.",
      });
    }

    if (!process.env.SECRET_KEY) {
      return res.status(500).json({
        success: false,
        message: "SECRET_KEY is not configured.",
      });
    }

    email = email.trim().toLowerCase();
    role = role.trim().toLowerCase();

    const existUser = await userModel
      .findOne({ email })
      .select("+password");

    if (!existUser) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (existUser.role !== role) {
      return res.status(403).json({
        success: false,
        message: "Role does not match.",
      });
    }

    // Schema method use kar rahe hain
    const isPasswordValid = await existUser.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(existUser);

    res.cookie("token", token, cookieOptions);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: existUser,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

module.exports = {
  register_user,
  login_user,
};