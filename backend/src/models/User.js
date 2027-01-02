const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    id: String,

    uid: String,

    name: {
      type: String,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      select: false,
    },

    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },

    phone: String,

    photoURL: String,

    address: String,
  },
  {
    timestamps: true,
    strict: false,
  },
);

module.exports = mongoose.model("User", userSchema);
