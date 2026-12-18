const User = require("../model/userSchema");
const registerUser = async (userData) => {
    const { name, email, password, age } = userData;
    const user = await User.create({
        name,
        email,
        password,
        age,
        role: "USER"
    });
    return user;
};
const loginUser = async (email, password) => {
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
        const error = new Error("User not found with this email");
        error.statusCode = 404;
        throw error;
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        const error = new Error("Incorrect password");
        error.statusCode = 401;
        throw error;
    }
    return user;
};
module.exports = { registerUser, loginUser };