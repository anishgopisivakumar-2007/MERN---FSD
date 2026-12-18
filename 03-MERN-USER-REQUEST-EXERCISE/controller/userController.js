const mongoose = require("mongoose");
const userService = require("../service/userServices");
const getUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json({ success: true, message: "Users fetched successfully", count: users.length, data: users });
  } catch (error) { next(error); }
};
const getUser = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user id" });
    const user = await userService.getUserById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, message: "User fetched successfully", data: user });
  } catch (error) { next(error); }
};
const getUserRequests = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user id" });
    const user = await userService.getUserById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    const requests = await userService.getRequestsByUser(req.params.id);
    res.status(200).json({ success: true, message: "Requests fetched successfully", count: requests.length, data: requests });
  } catch (error) { next(error); }
};
const removeUser = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user id" });
    const result = await userService.deleteUser(req.params.id);
    if (!result) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, message: "User and their requests deleted successfully", deletedRequests: result.deletedRequests });
  } catch (error) { next(error); }
};
module.exports = { getUsers, getUser, getUserRequests, removeUser };