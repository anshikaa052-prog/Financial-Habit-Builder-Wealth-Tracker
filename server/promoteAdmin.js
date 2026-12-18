require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");

const promoteAdmin = async () => {
  try {
    await connectDB();

    const user = await User.findOne({
      email: "testuser@example.com"
    });

    if (!user) {
      console.log("User not found: testuser@example.com");
      return;
    }

    user.role = "admin";
    await user.save();

    console.log("\nAdmin role updated successfully!");
    console.log("Name:", user.name);
    console.log("Email:", user.email);
    console.log("Role:", user.role);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

promoteAdmin();
