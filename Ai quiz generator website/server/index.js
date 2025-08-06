const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

// Import routes
const authRoutes = require("./routes/auth");
const quizRoutes = require("./routes/quiz");
const userRoutes = require("./routes/user");
const User = require("./models/User");

// Load env variables
dotenv.config();

// Initialize app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());

// Function to create a default admin user if no admin exists
const createDefaultAdmin = async () => {
  try {
    // Check if admin already exists
    const adminExists = await User.findOne({ role: "admin" });

    if (!adminExists) {
      // Create default admin - in production, use environment variables for these values
      const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || "admin@example.com";
      const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || "admin123456";

      // Create the admin user
      await User.create({
        email: adminEmail,
        password: adminPassword,
        role: "admin",
      });

      console.log(`Default admin user created: ${adminEmail}`);
      console.log(
        "IMPORTANT: Please change the default admin password immediately!"
      );
    }
  } catch (err) {
    console.error("Error creating default admin:", err);
  }
};

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("MongoDB connected");
    // Create default admin after successful connection
    createDefaultAdmin();
  })
  .catch((err) => console.error("MongoDB connection error:", err));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/user", userRoutes);

// Serve static assets in production
if (process.env.NODE_ENV === "production") {
  // Set static folder
  app.use(express.static(path.join(__dirname, "../client/build")));

  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "../client", "build", "index.html"));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: err.message || "Server Error",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
