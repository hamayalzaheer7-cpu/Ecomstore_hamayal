require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline/promises");
const User = require("./src/models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const resetAdminPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "elanstore",
    });

    console.log("MongoDB Connected!");

    const email = (await rl.question("Enter Admin Email: "))
      .trim()
      .toLowerCase();

    const user = await User.findOne({
      email,
      role: "admin",
    });

    if (!user) {
      console.log("Admin account not found!");
      return;
    }

    const newPassword = await rl.question("Enter New Admin Password: ");

    if (newPassword.length < 6) {
      console.log("Password must be at least 6 characters.");
      return;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;

    await user.save();

    console.log("Admin Password Updated Successfully!");
  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
};

resetAdminPassword();
