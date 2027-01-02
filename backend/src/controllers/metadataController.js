const AppMetadata = require("../models/AppMetadata");

// Get All Metadata
const getMetadata = async (req, res) => {
  try {
    const metadata = await AppMetadata.find();

    res.status(200).json(metadata);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Metadata
const getMetadataById = async (req, res) => {
  try {
    const metadata = await AppMetadata.findById(req.params.id);

    if (!metadata) {
      return res.status(404).json({
        message: "Metadata not found",
      });
    }

    res.status(200).json(metadata);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Metadata
const createMetadata = async (req, res) => {
  try {
    const metadata = await AppMetadata.create(req.body);

    res.status(201).json({
      message: "Metadata created successfully",
      metadata,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Metadata
const updateMetadata = async (req, res) => {
  try {
    const metadata = await AppMetadata.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );

    if (!metadata) {
      return res.status(404).json({
        message: "Metadata not found",
      });
    }

    res.status(200).json({
      message: "Metadata updated successfully",
      metadata,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Metadata
const deleteMetadata = async (req, res) => {
  try {
    const metadata = await AppMetadata.findByIdAndDelete(req.params.id);

    if (!metadata) {
      return res.status(404).json({
        message: "Metadata not found",
      });
    }

    res.status(200).json({
      message: "Metadata deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMetadata,
  getMetadataById,
  createMetadata,
  updateMetadata,
  deleteMetadata,
};
