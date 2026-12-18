const Request = require("../model/requestSchema");
exports.create = (data) => Request.create(data);
exports.mine = (userId) =>
  Request.find({
    user: userId,
    isDeleted: false
  }).sort({ createdAt: -1 });
exports.all = () =>
  Request.find({
    isDeleted: false,
    status: { $ne: "DRAFT" }
  })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });
exports.get = (id) =>
  Request.findOne({
    _id: id,
    isDeleted: false
  })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");