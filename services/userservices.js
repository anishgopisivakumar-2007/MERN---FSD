const User = require("../models/userSchema");
const bcrypt = require("bcryptjs");
const validatePassword = password => {
    const errors = [];
    if (typeof password !== "string" || password.length < 8) errors.push("Password must be at least 8 characters long");
    if (typeof password !== "string" || !/[A-Z]/.test(password)) errors.push("Password must contain at least one uppercase letter");
    if (typeof password !== "string" || !/[a-z]/.test(password)) errors.push("Password must contain at least one lowercase letter");
    if (typeof password !== "string" || !/[^A-Za-z0-9]/.test(password)) errors.push("Password must contain at least one special character");
    return errors;
};
const createUser = async userData => {
    if (!userData || typeof userData !== "object" || Array.isArray(userData)) {
        const error = new Error("Validation failed");
        error.statusCode = 400;
        error.errors = ["User data is required"];
        throw error;
    }
    const passwordErrors = validatePassword(userData.password);
    if (passwordErrors.length) {
        const error = new Error("Validation failed");
        error.statusCode = 400;
        error.errors = passwordErrors;
        throw error;
    }
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    return await User.create({ ...userData, password: hashedPassword });
};
const getAllUsers = async () => await User.find().select("-password");
const getUserById = async id => await User.findById(id).select("-password");
const updateUser = async (id, updateData) => {
    if (!updateData || typeof updateData !== "object" || Array.isArray(updateData)) {
        const error = new Error("Validation failed");
        error.statusCode = 400;
        error.errors = ["Update data is required"];
        throw error;
    }
    const allowedFields = ["name", "email", "password", "age", "role"];
    const invalidFields = Object.keys(updateData).filter(field => !allowedFields.includes(field));
    if (invalidFields.length) {
        const error = new Error("Invalid update fields");
        error.statusCode = 400;
        error.errors = invalidFields.map(field => `${field} is not an allowed update field`);
        throw error;
    }
    if (!Object.keys(updateData).length) {
        const error = new Error("Validation failed");
        error.statusCode = 400;
        error.errors = ["Update data cannot be empty"];
        throw error;
    }
    const user = await User.findById(id);
    if (!user) return null;
    if (updateData.password !== undefined) {
        const passwordErrors = validatePassword(updateData.password);
        if (passwordErrors.length) {
            const error = new Error("Validation failed");
            error.statusCode = 400;
            error.errors = passwordErrors;
            throw error;
        }
        updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    Object.keys(updateData).forEach(field => user[field] = updateData[field]);
    await user.save();
    return user;
};
const deleteUser = async id => await User.findByIdAndDelete(id);
module.exports = { createUser, getAllUsers, getUserById, updateUser, deleteUser };
