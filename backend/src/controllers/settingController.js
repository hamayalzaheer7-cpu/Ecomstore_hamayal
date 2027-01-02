
const mongoose = require("mongoose");
const Setting = require("../models/Setting");

// Find Setting using MongoDB ID or Firebase ID
const findSetting = (id) => {
  if (mongoose.isValidObjectId(id)) {
    return Setting.findOne({
      $or: [{ _id: id }, { id: id }],
    });
  }

  return Setting.findOne({ id: id });
};

// Get All Settings
const getSettings = async (req, res) => {
  try {
    const settings = await Setting.find();

    res.status(200).json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Setting
const getSettingById = async (req, res) => {
  try {
    const setting = await findSetting(req.params.id);

    if (!setting) {
      return res.status(404).json({
        message: "Setting not found",
      });
    }

    res.status(200).json(setting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Setting
const createSetting = async (req, res) => {
  try {
    const setting = await Setting.create(req.body);

    res.status(201).json({
      message: "Setting created successfully",
      setting,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update Setting
const updateSetting = async (req, res) => {
  try {
    const setting = await findSetting(req.params.id);

    if (!setting) {
      return res.status(404).json({
        message: "Setting not found",
      });
    }

    Object.assign(setting, req.body);

    await setting.save();

    res.status(200).json({
      message: "Setting updated successfully",
      setting,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete Setting
const deleteSetting = async (req, res) => {
  try {
    const setting = await findSetting(req.params.id);

    if (!setting) {
      return res.status(404).json({
        message: "Setting not found",
      });
    }

    await setting.deleteOne();

    res.status(200).json({
      message: "Setting deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getSettings,
  getSettingById,
  createSetting,
  updateSetting,
  deleteSetting,
};
