const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const sendEmail = require("../services/emailService");

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
};

// Customer Signup
const signup = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: cleanEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: cleanEmail,
      password: hashedPassword,
      phone,
      role: "customer",
    });

    const token = generateToken(user);

    // Send Welcome Email
    try {
      await sendEmail({
        to: user.email,
        subject: "Welcome to ÉLAN STUDIO!",
        htmlContent: `
          <div style="font-family: Arial, sans-serif; padding: 25px; color: #333;">
            <h2 style="color: #3d5a4c;">Welcome to ÉLAN STUDIO!</h2>

            <p>Hello ${String(user.name).replace(/[&<>"']/g, "")},</p>

            <p>
              Thank you for creating your account with ÉLAN STUDIO.
              We're happy to have you with us!
            </p>

            <p>
              Explore our latest collections and discover your personal style.
            </p>

            <p style="color: #3d5a4c; font-weight: bold;">
              Thank you for choosing ÉLAN STUDIO.
            </p>
          </div>
        `,
        textContent: `
          Welcome to ÉLAN STUDIO!

          Hello ${user.name},

          Thank you for creating your account.
          We're happy to have you with us!

          Thank you for choosing ÉLAN STUDIO.
        `,
      });
    } catch (emailError) {
      console.error("Welcome email error:", emailError.message);
    }

    res.status(201).json({
      message: "Signup successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// User Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user || !user.password) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(user);

    res.status(200).json({
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get Logged-in User
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Export Functions
module.exports = {
  signup,
  login,
  getMe,
};
