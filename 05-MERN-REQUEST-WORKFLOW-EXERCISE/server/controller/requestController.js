const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const Service = require("../service/requestServices");
const fail = (res, status, message) =>
  res.status(status).json({
    success: false,
    message
  });
const validId = (id) => mongoose.Types.ObjectId.isValid(id);
const allowedFields = ["loanType", "amount", "tenureMonths", "purpose"];
const ownedRequest = async (req, res) => {
  if (!validId(req.params.id)) {
    fail(res, 400, "Invalid request id");
    return null;
  }
  const item = await Request.findOne({
    _id: req.params.id,
    isDeleted: false
  });
  if (!item) {
    fail(res, 404, "Request not found");
    return null;
  }
  if (String(item.user) !== String(req.user._id)) {
    fail(res, 403, "Access denied: you can only manage your own requests");
    return null;
  }
  return item;
};
exports.create = async (req, res, next) => {
  try {
    const data = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        data[field] = req.body[field];
      }
    }
    const item = await Service.create({
      ...data,
      user: req.user._id,
      status: "DRAFT"
    });
    res.status(201).json({
      success: true,
      message: "Draft created successfully",
      data: item
    });
  } catch (error) {
    next(error);
  }
};
exports.listMine = async (req, res, next) => {
  try {
    const data = await Service.mine(req.user._id);
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
};
exports.listAll = async (req, res, next) => {
  try {
    const data = await Service.all();
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
};
exports.getOne = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return fail(res, 400, "Invalid request id");
    }
    const item = await Service.get(req.params.id);
    if (!item || (req.user.role === "ADMIN" && item.status === "DRAFT")) {
      return fail(res, 404, "Request not found");
    }
    if (
      req.user.role === "USER" &&
      String(item.user._id) !== String(req.user._id)
    ) {
      return fail(res, 403, "Access denied: you can only access your own requests");
    }
    res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: item
    });
  } catch (error) {
    next(error);
  }
};
exports.update = async (req, res, next) => {
  try {
    const item = await ownedRequest(req, res);
    if (!item) return;
    if (item.status !== "DRAFT") {
      return fail(res, 409, "Only DRAFT requests can be edited");
    }
    const keys = Object.keys(req.body);
    if (!keys.length) {
      return fail(res, 400, "No fields provided to update");
    }
    if (keys.some((key) => !allowedFields.includes(key))) {
      return fail(res, 400, "Only loanType, amount, tenureMonths and purpose can be edited");
    }
    Object.assign(item, req.body);
    await item.save();
    res.status(200).json({
      success: true,
      message: "Draft updated successfully",
      data: item
    });
  } catch (error) {
    next(error);
  }
};
exports.submit = async (req, res, next) => {
  try {
    const item = await ownedRequest(req, res);
    if (!item) return;
    if (item.status !== "DRAFT") {
      return fail(res, 409, "Only DRAFT requests can be submitted");
    }
    item.status = "PENDING";
    item.submittedAt = new Date();
    await item.save();
    res.status(200).json({
      success: true,
      message: "Request submitted successfully",
      data: item
    });
  } catch (error) {
    next(error);
  }
};
exports.discard = async (req, res, next) => {
  try {
    const item = await ownedRequest(req, res);
    if (!item) return;
    if (item.status !== "DRAFT") {
      return fail(res, 409, "Only DRAFT requests can be discarded");
    }
    item.isDeleted = true;
    item.deletedAt = new Date();
    await item.save();
    res.status(200).json({
      success: true,
      message: "Draft discarded successfully"
    });
  } catch (error) {
    next(error);
  }
};
exports.cancel = async (req, res, next) => {
  try {
    const item = await ownedRequest(req, res);
    if (!item) return;
    if (item.status !== "PENDING") {
      return fail(res, 409, "Only PENDING requests can be cancelled");
    }
    item.status = "CANCELLED";
    await item.save();
    res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data: item
    });
  } catch (error) {
    next(error);
  }
};
exports.decide = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return fail(res, 400, "Invalid request id");
    }
    const item = await Request.findOne({
      _id: req.params.id,
      isDeleted: false
    });
    if (!item || item.status === "DRAFT") {
      return fail(res, 404, "Request not found");
    }
    if (item.status !== "PENDING") {
      return fail(res, 409, "Only PENDING requests can be approved or rejected");
    }
    const { status, remarks = "" } = req.body;
    if (!["APPROVED", "REJECTED"].includes(status)) {
      return fail(res, 400, "Status must be APPROVED or REJECTED");
    }
    if (status === "REJECTED" && !remarks.trim()) {
      return fail(res, 400, "Remarks are required when rejecting a request");
    }
    if (remarks.length > 300) {
      return fail(res, 400, "Remarks cannot exceed 300 characters");
    }
    item.status = status;
    item.remarks = remarks.trim();
    item.reviewedBy = req.user._id;
    item.reviewedAt = new Date();
    await item.save();
    res.status(200).json({
      success: true,
      message: status === "APPROVED"
        ? "Request approved successfully"
        : "Request rejected successfully",
      data: item
    });
  } catch (error) {
    next(error);
  }
};