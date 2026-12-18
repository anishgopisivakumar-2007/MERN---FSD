module.exports = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: Object.values(error.errors).map((item) => item.message)
    });
  }
  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID"
    });
  }
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Email already exists"
    });
  }
  res.status(error.status || 500).json({
    success: false,
    message: error.status ? error.message : "Internal server error"
  });
};