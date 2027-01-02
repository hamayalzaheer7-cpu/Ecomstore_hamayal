const mongoose = require("mongoose");
const User = require("../models/User");

// Find User using MongoDB ID or Firebase UID
const findUser = (id) => {
  if (mongoose.isValidObjectId(id)) {
    return User.findOne({
      $or: [{ _id: id }, { id: id }, { uid: id }],
    });
  }

  return User.findOne({
    $or: [{ id: id }, { uid: id }],
  });
};

// Get All Users
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single User
const getUserById = async (req, res) => {
  try {
    const user = await findUser(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const userData = user.toObject();
    delete userData.password;

    res.status(200).json(userData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create User
const createUser = async (req, res) => {
  try {
    const user = await User.create(req.body);

    const userData = user.toObject();
    delete userData.password;

    res.status(201).json({
      message: "User created successfully",
      user: userData,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update User
const updateUser = async (req, res) => {
  try {
    const updateData = { ...req.body };

    delete updateData.password;
    delete updateData.role;
    delete updateData._id;

    const user = await findUser(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    Object.assign(user, updateData);

    await user.save();

    const userData = user.toObject();
    delete userData.password;

    res.status(200).json({
      message: "User updated successfully",
      user: userData,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete User
const deleteUser = async (req, res) => {
  try {
    const user = await findUser(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    await user.deleteOne();

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
