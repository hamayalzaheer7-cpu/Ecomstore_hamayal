const express = require("express");

const router = express.Router();

const {
  getSettings,
  getSettingById,
  createSetting,
  updateSetting,
  deleteSetting,
} = require("../controllers/settingController");

// Get All Settings
router.get("/", getSettings);

// Get Single Setting
router.get("/:id", getSettingById);

// Create Setting
router.post("/", createSetting);

// Update Setting
router.put("/:id", updateSetting);

// Delete Setting
router.delete("/:id", deleteSetting);

module.exports = router;
