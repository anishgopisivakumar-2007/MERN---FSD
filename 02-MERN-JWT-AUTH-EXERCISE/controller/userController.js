const mongoose = require("mongoose");
const {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
} = require("../service/userServices");
const safeUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    age: user.age,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
});
const getUsers = async (req, res, next) => {
    try {
        const users = await getAllUsers();
        res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            count: users.length,
            data: users.map(safeUser)
        });
    } catch (error) {
        next(error);
    }
};
const getUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user id"
            });
        }
        const user = await getUserById(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        res.status(200).json({
            success: true,
            message: "User fetched successfully",
            data: safeUser(user)
        });
    } catch (error) {
        next(error);
    }
};
const updateUserDetails = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updateData = req.body || {};
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user id"
            });
        }
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided to update"
            });
        }
        if (req.user.role !== "ADMIN" &&
            Object.prototype.hasOwnProperty.call(updateData, "role")) {
            return res.status(403).json({
                success: false,
                message: "Only ADMIN can change a role"
            });
        }
        const allowedFields = ["name", "email", "password", "age", "role"];
        const invalidFields = Object.keys(updateData).filter(
            field => !allowedFields.includes(field)
        );
        if (invalidFields.length) {
            return res.status(400).json({
                success: false,
                message: "Invalid fields provided"
            });
        }
        const user = await updateUser(id, updateData);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: safeUser(user)
        });
    } catch (error) {
        next(error);
    }
};
const deleteUserDetails = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user id"
            });
        }
        const user = await deleteUser(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
module.exports = {
    getUsers,
    getUser,
    updateUserDetails,
    deleteUserDetails
};