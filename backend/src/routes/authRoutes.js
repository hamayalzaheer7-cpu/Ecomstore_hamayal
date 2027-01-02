const express = require("express");
const router = express.Router();

const { signup, login, getMe } = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Customer Signup
router.post("/signup", signup);

// Customer and Admin Login
router.post("/login", login);

// Get Logged-in User
router.get("/me", protect, getMe);

module.exports = router;
