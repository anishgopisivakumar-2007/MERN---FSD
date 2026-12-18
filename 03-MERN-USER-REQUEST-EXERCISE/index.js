require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const authRoute = require("./routes/authRoute");
const userRoute = require("./routes/userRoute");
const requestRoute = require("./routes/requestRoute");
const errorMiddleware = require("./middleware/errorMiddleware");
const app = express();
if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing from .env");
app.use(express.json());
app.use(cookieParser());
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Server is running" });
});
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/requests", requestRoute);
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});
app.use(errorMiddleware);
const PORT = process.env.PORT || 5000;
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};
startServer();