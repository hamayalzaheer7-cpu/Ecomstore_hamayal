const mongoose = require("mongoose");

const appMetadataSchema = new mongoose.Schema(
  {
    id: String,

    key: {
      type: String,
      required: false,
    },

    value: mongoose.Schema.Types.Mixed,

    description: String,
  },
  {
    timestamps: true,
    strict: false,
  },
);

module.exports = mongoose.model(
  "AppMetadata",
  appMetadataSchema,
  "appMetadata",
);
