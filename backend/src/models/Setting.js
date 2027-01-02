const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },

    key: String,

    value: mongoose.Schema.Types.Mixed,

    description: String,

    storeName: String,

    email: String,

    phone: String,

    address: String,

    currency: String,
  },
  {
    timestamps: true,
    strict: false,
  },
);

module.exports = mongoose.model("Setting", settingSchema, "settings");
