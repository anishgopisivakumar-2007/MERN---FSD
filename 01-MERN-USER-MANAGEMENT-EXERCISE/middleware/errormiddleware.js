const errorMiddleware = (err, req, res, next) => {
    console.error(err);
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal server error";
    let errors = [];
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Validation failed";
        errors = Object.values(err.errors).map(
            (validationError) => validationError.message
        );
    }
    else if (err.code === 11000) {
        statusCode = 409;
        message = "Email already exists";
    }
    else if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID";
    }
    else if (err.errors) {
        errors = err.errors;
    }
    if (statusCode === 500) {
        message = "Internal server error";
        errors = [];
    }
    res.status(statusCode).json({
        success: false,
        message,
        ...(errors.length > 0 && { errors })
    });
};
module.exports = errorMiddleware;