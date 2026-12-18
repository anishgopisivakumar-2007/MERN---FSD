const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequest,
  updateRequest,
  cancelRequest,
  decideRequest
} = require("../controller/requestController");
router.post("/", protect, authorizeRoles("USER"), createRequest);
router.get("/my", protect, authorizeRoles("USER"), getMyRequests);
router.get("/", protect, authorizeRoles("ADMIN"), getAllRequests);
router.get("/:id", protect, getRequest);
router.patch("/:id", protect, updateRequest);
router.patch("/:id/cancel", protect, cancelRequest);
router.patch("/:id/status", protect, authorizeRoles("ADMIN"), decideRequest);
module.exports = router;