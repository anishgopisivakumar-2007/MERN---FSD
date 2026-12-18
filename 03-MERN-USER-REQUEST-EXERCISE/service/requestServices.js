const Request = require("../model/requestSchema");
const createRequest = async (data) => {
  return await Request.create(data);
};
const getMyRequests = async (userId) => {
  return await Request.find({ user: userId })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};
const getAllRequests = async () => {
  return await Request.find()
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};
const getRequestById = async (id) => {
  return await Request.findById(id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};
const getRequestsByUser = async (userId) => {
  return await Request.find({ user: userId })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};
module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  getRequestsByUser
};