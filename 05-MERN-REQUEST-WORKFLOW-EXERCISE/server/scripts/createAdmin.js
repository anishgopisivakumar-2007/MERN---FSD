require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../model/userSchema");
const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    if (!email || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_NAME || !process.env.ADMIN_AGE) {
      throw new Error("Admin environment variables are missing");
    }
    const existing = await User.findOne({ email });
    if (existing) {
      if (existing.role !== "ADMIN") {
        existing.role = "ADMIN";
        await existing.save();
      }
      console.log("Admin account already exists; role verified.");
    } else {
      await User.create({
        name: process.env.ADMIN_NAME,
        email,
        password: process.env.ADMIN_PASSWORD,
        age: Number(process.env.ADMIN_AGE),
        role: "ADMIN"
      });
      console.log("Admin created successfully.");
    }
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};
createAdmin();