const express = require("express");
const router = express.Router();
const User = require("../models/User");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

// Middleware
const { protect, adminOnly } = require("../middleware/auth");

// Configure email transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || "gmail",
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// For development/testing - use ethereal.email (no real emails sent)
const setupTestTransporter = async () => {
  try {
    // Create a test account at ethereal.email
    const testAccount = await nodemailer.createTestAccount();

    // Create a testing transporter
    return nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  } catch (error) {
    console.error("Failed to create test email account:", error);
    return null;
  }
};

// Helper function to send email
const sendEmail = async (options) => {
  try {
    // Determine if we're in development mode
    const isDevelopment = process.env.NODE_ENV !== "production";
    let emailTransporter = transporter;
    let previewUrl = null;

    // Use test transporter in development mode if configured
    if (isDevelopment && !process.env.EMAIL_USERNAME) {
      emailTransporter = await setupTestTransporter();
    }

    if (!emailTransporter) {
      throw new Error("Email transporter not configured");
    }

    // Setup email data
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Quiz App" <noreply@quizapp.com>',
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    // Send the email
    const info = await emailTransporter.sendMail(mailOptions);

    // For dev environment, log preview URL from ethereal
    if (isDevelopment && !process.env.EMAIL_USERNAME) {
      console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
      previewUrl = nodemailer.getTestMessageUrl(info);
    }

    return { success: true, previewUrl };
  } catch (error) {
    console.error("Email sending error:", error);
    return { success: false, error };
  }
};

// @route   POST /api/auth/register
// @desc    Register a user
// @access  Public
router.post("/register", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res
        .status(400)
        .json({ success: false, error: "User already exists" });
    }

    // Create user
    user = await User.create({
      email,
      password,
    });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, error: "Please provide email and password" });
    }

    // Check for user
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid credentials" });
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid credentials" });
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Forgot password - generates token and sends email
// @access  Public
router.post("/forgot-password", async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res
        .status(400)
        .json({ success: false, error: "Please provide an email address" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      // For security reasons, don't reveal if the user exists or not
      return res.status(200).json({
        success: true,
        message:
          "If your email is registered, you will receive a password reset link",
      });
    }

    // Get reset token
    const resetToken = user.getResetPasswordToken();

    // Save the user with the reset token
    await user.save({ validateBeforeSave: false });

    // Create reset URL
    const resetUrl = `${
      process.env.FRONTEND_URL || "http://localhost:3000"
    }/reset-password/${resetToken}`;

    // Create email message
    const message = `
      <p>You are receiving this email because you (or someone else) has requested the reset of a password.</p>
      <p>Please click the link below to reset your password:</p>
      <p><a href="${resetUrl}" target="_blank">Reset Password</a></p>
      <p>Or copy and paste this URL in your browser: ${resetUrl}</p>
      <p>This link will expire in 30 minutes.</p>
      <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>
    `;

    const result = await sendEmail({
      to: user.email,
      subject: "Password Reset Request",
      text: `Reset your password: ${resetUrl}`,
      html: message,
    });

    if (!result.success) {
      // If email fails, reset the token and expiry
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });

      console.error("Email sending failed:", result.error);
      return res.status(500).json({
        success: false,
        error: "Email could not be sent. Please try again later.",
      });
    }

    const response = {
      success: true,
      message:
        "If your email is registered, you will receive a password reset link",
    };

    // For development environment, include the preview URL
    if (result.previewUrl && process.env.NODE_ENV !== "production") {
      response.previewUrl = result.previewUrl;
    }

    return res.status(200).json(response);
  } catch (err) {
    console.error("Password reset error:", err);
    return res.status(500).json({
      success: false,
      error: "An unexpected error occurred. Please try again later.",
    });
  }
});

// @route   PUT /api/auth/reset-password/:resetToken
// @desc    Reset password based on token
// @access  Public
router.put("/reset-password/:resetToken", async (req, res, next) => {
  try {
    const { password } = req.body;

    // Validate password
    if (!password) {
      return res.status(400).json({
        success: false,
        error: "Please provide a new password",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: "Password must be at least 6 characters long",
      });
    }

    // Get hashed token
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(req.params.resetToken)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        error:
          "Invalid or expired reset token. Please request a new password reset link.",
      });
    }

    // Set new password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    // Send confirmation email
    try {
      await sendEmail({
        to: user.email,
        subject: "Password Reset Successful",
        text: "Your password has been successfully reset. If you did not make this change, please contact support immediately.",
        html: `
          <p>Your password has been successfully reset.</p>
          <p>If you did not make this change, please contact support immediately.</p>
        `,
      });
    } catch (error) {
      // Just log the error, don't prevent the password reset
      console.error("Failed to send password reset confirmation email:", error);
    }

    return res.status(200).json({
      success: true,
      message:
        "Your password has been reset successfully. You can now log in with your new password.",
    });
  } catch (err) {
    console.error("Password reset error:", err);
    return res.status(500).json({
      success: false,
      error: "An unexpected error occurred. Please try again later.",
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get("/me", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/auth/register-admin
// @desc    Register a new admin user (Admin only)
// @access  Private (Admin only)
router.post("/register-admin", protect, adminOnly, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res
        .status(400)
        .json({ success: false, error: "User already exists" });
    }

    // Create user with admin role
    user = await User.create({
      email,
      password,
      role: "admin",
    });

    res.status(201).json({
      success: true,
      message: `Admin user ${email} has been created`,
      data: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Helper function to get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken();

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      email: user.email,
      role: user.role,
    },
  });
};

module.exports = router;
