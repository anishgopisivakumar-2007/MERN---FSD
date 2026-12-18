const auth = require("../service/authServices");
const generateToken = require("../utils/generateToken");
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 24 * 60 * 60 * 1000,
  path: "/"
};
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, age } = req.body;
    if (!name || !email || !password || age === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and age are required"
      });
    }
    const user = await auth.register({
      name,
      email,
      password,
      age
    });
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user
    });
  } catch (error) {
    next(error);
  }
};
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }
    const user = await auth.login(email, password);
    res.cookie("token", generateToken(user._id), cookieOptions);
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: user
    });
  } catch (error) {
    next(error);
  }
};
exports.logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/"
  });
  res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
};
exports.me = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Profile fetched successfully",
    data: req.user
  });
};