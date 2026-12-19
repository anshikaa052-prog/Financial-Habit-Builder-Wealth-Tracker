const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const sendServerError = (res, error, action) => {
  console.error(`${action}:`, error.message);

  return res.status(500).json({
    success: false,
    message: "Something went wrong. Please try again later.",
  });
};

// Register User
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid name, email and password.",
      });
    }

    const cleanName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 60) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 60 characters.",
      });
    }

    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 72 characters.",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists with this email.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: cleanName,
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "User already exists with this email.",
      });
    }

    return sendServerError(res, error, "Registration error");
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      password.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email and password.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.status === "blocked") {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked. Please contact the administrator.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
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
    return sendServerError(res, error, "Login error");
  }
};

// Get User Profile
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully!",
      user,
    });
  } catch (error) {
    return sendServerError(res, error, "Profile fetch error");
  }
};

// Update Financial Profile
const updateFinancialProfile = async (req, res) => {
  try {
    const {
      age,
      occupation,
      monthlyIncome,
      monthlySavingsTarget,
      financialGoal,
      riskTolerance,
      currency,
    } = req.body || {};

    const allowedFields = {
      age,
      occupation,
      monthlyIncome,
      monthlySavingsTarget,
      financialGoal,
      riskTolerance,
      currency,
    };

    const updates = {};

    for (const [key, value] of Object.entries(allowedFields)) {
      if (value === undefined) continue;

      if (key === "age") {
        if (value === null) {
          updates.age = null;
          continue;
        }

        if (
          typeof value !== "number" ||
          !Number.isInteger(value) ||
          value < 16 ||
          value > 100
        ) {
          return res.status(400).json({
            success: false,
            message: "Age must be a whole number between 16 and 100.",
          });
        }
      }

      if (key === "monthlyIncome" || key === "monthlySavingsTarget") {
        if (
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0 ||
          value > 1000000000000
        ) {
          return res.status(400).json({
            success: false,
            message: `${key} must be a valid non-negative number.`,
          });
        }
      }

      if (key === "occupation") {
        if (typeof value !== "string" || value.trim().length > 100) {
          return res.status(400).json({
            success: false,
            message: "Occupation must be a text value up to 100 characters.",
          });
        }
        updates.occupation = value.trim();
        continue;
      }

      if (key === "financialGoal") {
        const allowedGoals = [
          "save-money",
          "build-emergency-fund",
          "pay-off-debt",
          "invest",
          "build-wealth",
          "other",
          "",
        ];

        if (!allowedGoals.includes(value)) {
          return res.status(400).json({
            success: false,
            message: "Invalid financial goal.",
          });
        }
      }

      if (key === "riskTolerance") {
        if (!["low", "medium", "high", ""].includes(value)) {
          return res.status(400).json({
            success: false,
            message: "Invalid risk tolerance value.",
          });
        }
      }

      if (key === "currency") {
        if (
          typeof value !== "string" ||
          !/^[A-Z]{3}$/.test(value)
        ) {
          return res.status(400).json({
            success: false,
            message: "Currency must be a valid three-letter currency code.",
          });
        }
      }

      updates[key] = value;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one valid profile field.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Financial profile updated successfully!",
      user,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Please provide valid financial profile details.",
      });
    }

    return sendServerError(res, error, "Financial profile update error");
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateFinancialProfile,
};
