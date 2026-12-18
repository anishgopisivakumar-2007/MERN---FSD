const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const populateRequest = (query) => query
  .populate("user", "name email role")
  .populate("reviewedBy", "name email");
const invalidId = (res) => res.status(400).json({ success: false, message: "Invalid request id" });
const notFound = (res) => res.status(404).json({ success: false, message: "Request not found" });
const locked = (res, status) => res.status(409).json({ success: false, message: `Request is already ${status} and cannot be changed` });
const handleValidation = (error, res) => {
  if (error.name === "ValidationError" || error.name === "CastError") {
    const errors = error.name === "ValidationError"
      ? Object.values(error.errors).map(e => e.message)
      : [error.message];
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  throw error;
};
const createRequest = async (req, res, next) => {
  try {
    const { loanType, amount, tenureMonths, purpose } = req.body;
    const request = await Request.create({ user: req.user._id, loanType, amount, tenureMonths, purpose });
    res.status(201).json({ success: true, message: "Request created successfully", data: request });
  } catch (error) { try { handleValidation(error, res); } catch (e) { next(e); } }
};
const getMyRequests = async (req, res, next) => {
  try {
    const requests = await populateRequest(Request.find({ user: req.user._id }));
    res.status(200).json({ success: true, message: "Requests fetched successfully", count: requests.length, data: requests });
  } catch (error) { next(error); }
};
const getAllRequests = async (req, res, next) => {
  try {
    const requests = await populateRequest(Request.find());
    res.status(200).json({ success: true, message: "Requests fetched successfully", count: requests.length, data: requests });
  } catch (error) { next(error); }
};
const getRequest = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return invalidId(res);
    const request = await populateRequest(Request.findById(req.params.id));
    if (!request) return notFound(res);
    if (req.user.role !== "ADMIN" && !request.user._id.equals(req.user._id)) {
      return res.status(403).json({ success: false, message: "Access denied: you can only access your own requests" });
    }
    res.status(200).json({ success: true, message: "Request fetched successfully", data: request });
  } catch (error) { next(error); }
};
const updateRequest = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return invalidId(res);
    const request = await Request.findById(req.params.id);
    if (!request) return notFound(res);
    if (!request.user.equals(req.user._id)) return res.status(403).json({ success: false, message: "Access denied: only the owner can edit or cancel this request" });
    if (request.status !== "PENDING") return locked(res, request.status);
    const allowed = ["loanType", "amount", "tenureMonths", "purpose"];
    const keys = Object.keys(req.body);
    if (!keys.length) return res.status(400).json({ success: false, message: "No fields provided to update" });
    if (keys.some(key => !allowed.includes(key))) return res.status(400).json({ success: false, message: "Only loanType, amount, tenureMonths and purpose can be edited" });
    keys.forEach(key => { request[key] = req.body[key]; });
    await request.save();
    const updated = await populateRequest(Request.findById(request._id));
    res.status(200).json({ success: true, message: "Request updated successfully", data: updated });
  } catch (error) { try { handleValidation(error, res); } catch (e) { next(e); } }
};
const cancelRequest = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return invalidId(res);
    const request = await Request.findById(req.params.id);
    if (!request) return notFound(res);
    if (!request.user.equals(req.user._id)) return res.status(403).json({ success: false, message: "Access denied: only the owner can edit or cancel this request" });
    if (request.status !== "PENDING") return locked(res, request.status);
    request.status = "CANCELLED";
    await request.save();
    res.status(200).json({ success: true, message: "Request cancelled successfully", data: request });
  } catch (error) { next(error); }
};
const decideRequest = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return invalidId(res);
    const { status, remarks } = req.body;
    if (!["APPROVED", "REJECTED"].includes(status)) return res.status(400).json({ success: false, message: "Status must be APPROVED or REJECTED" });
    if (status === "REJECTED" && (!remarks || !remarks.trim())) return res.status(400).json({ success: false, message: "Remarks are required when rejecting a request" });
    const request = await Request.findById(req.params.id);
    if (!request) return notFound(res);
    if (request.status !== "PENDING") return locked(res, request.status);
    request.status = status;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    if (remarks !== undefined) request.remarks = remarks;
    await request.save();
    res.status(200).json({
      success: true,
      message: status === "APPROVED" ? "Request approved successfully" : "Request rejected successfully",
      data: await populateRequest(Request.findById(request._id))
    });
  } catch (error) { try { handleValidation(error, res); } catch (e) { next(e); } }
};
module.exports = { createRequest, getMyRequests, getAllRequests, getRequest, updateRequest, cancelRequest, decideRequest };