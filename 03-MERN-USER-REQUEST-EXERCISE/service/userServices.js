const User = require("../model/userSchema");
const Request = require("../model/requestSchema");
const getAllUsers = () => User.find().select("-password");
const getUserById = (id) => User.findById(id).select("-password");
const getRequestsByUser = (id) => Request.find({ user: id })
  .populate("user", "name email role")
  .populate("reviewedBy", "name email");
const deleteUser = async (id) => {
  const user = await User.findById(id);
  if (!user) return null;
  if (user.role === "ADMIN") {
    const error = new Error("ADMIN account cannot be deleted");
    error.statusCode = 403;
    throw error;
  }
  const result = await Request.deleteMany({ user: id });
  await user.deleteOne();
  return { deletedRequests: result.deletedCount };
};
module.exports = { getAllUsers, getUserById, getRequestsByUser, deleteUser };