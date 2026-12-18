const { registerUser, loginUser } = require("../service/authServices");
const generateToken = require("../utils/generateToken");
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/"
};
const safeUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    age: user.age,
    role: user.role
});
const register = async (req, res, next) => {
    try {
        const user = await registerUser(req.body);
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: safeUser(user)
        });
    } catch (error) {
        next(error);
    }
};
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }
        const user = await loginUser(email, password);
        const token = generateToken(user._id);
        res.cookie("token", token, cookieOptions);
        res.status(200).json({
            success: true,
            message: "Login successful",
            data: safeUser(user)
        });
    } catch (error) {
        next(error);
    }
};
const logout = (req, res) => {
    res.clearCookie("token", cookieOptions);
    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};
const me = (req, res) => {
    res.status(200).json({
        success: true,
        data: safeUser(req.user)
    });
};
module.exports = { register, login, logout, me };