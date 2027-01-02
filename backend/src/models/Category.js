const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    id: Number,

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    image: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    strict: false,
  },
);

module.exports = mongoose.model("Category", categorySchema);
