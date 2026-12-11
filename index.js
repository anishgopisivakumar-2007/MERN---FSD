const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
dotenv.config();
const app = express();
app.use(express.json());
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "Server is running"
    });
});
const userRoute = require("./routes/userroute");
app.use("/api/users", userRoute);
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});
const errorMiddleware = require("./middleware/errormiddleware");
app.use(errorMiddleware);
const PORT = process.env.PORT || 5000;
const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};
startServer();