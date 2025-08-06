const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect routes
exports.protect = async (req, res, next) => {
  let token;

  // Check for token in headers
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    // Set token from Bearer token in header
    token = req.headers.authorization.split(" ")[1];
  }

  // Make sure token exists
  if (!token) {
    return res
      .status(401)
      .json({ success: false, error: "Not authorized to access this route" });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Add user to request object
    req.user = await User.findById(decoded.id);

    next();
  } catch (err) {
    return res
      .status(401)
      .json({ success: false, error: "Not authorized to access this route" });
  }
};

// Admin only access
exports.adminOnly = async (req, res, next) => {
  // req.user should already be available from the protect middleware
  if (!req.user || req.user.role !== "admin") {
    return res
      .status(403)
      .json({
        success: false,
        error: "Admin access required for this resource",
      });
  }

  next();
};
