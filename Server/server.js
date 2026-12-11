
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

// Database connection
const connectDB = require("./config/db");

// Existing route imports
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const clubRoutes = require("./routes/clubRoutes");
const postRoutes = require("./routes/postRoutes");
const lostFoundRoutes = require("./routes/lostFoundRoutes");
const announcementRoutes = require("./routes/announcementRoutes");

// Admin route imports
const adminRoutes = require("./routes/adminRoutes");
const adminEventRoutes = require("./routes/adminEventRoutes");

// Error handling middleware
const {
  notFound,
  errorHandler
} = require("./middleware/errorMiddleware");
const app = express();

// --------------------------------------------------
// 1. ENVIRONMENT VALIDATION
// --------------------------------------------------

if (!process.env.MONGODB_URI) {
  console.error("ERROR: MONGODB_URI is missing in .env");
  process.exit(1);
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("ERROR: JWT_SECRET must contain at least 32 characters.");
  process.exit(1);
}

// --------------------------------------------------
// 2. CORS CONFIGURATION
// --------------------------------------------------

const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:5173"
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without an origin, such as Postman
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
  })
);

// --------------------------------------------------
// 3. GLOBAL MIDDLEWARE
// --------------------------------------------------

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// --------------------------------------------------
// 4. ROOT AND HEALTH CHECK ROUTES
// --------------------------------------------------

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Campus Connect API is running."
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Campus Connect server is healthy.",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected"
  });
});

// --------------------------------------------------
// 5. APPLICATION ROUTES
// --------------------------------------------------

// Authentication
app.use("/api/auth", authRoutes);

// Events
app.use("/api/events", eventRoutes);

// Clubs
app.use("/api/clubs", clubRoutes);

// Community posts
app.use("/api/posts", postRoutes);

// Lost and Found
app.use("/api/lost-found", lostFoundRoutes);

// Announcements
app.use("/api/announcements", announcementRoutes);

// Admin - User Management
app.use("/api/admin", adminRoutes);

// Admin - Event Management
app.use("/api/admin/events", adminEventRoutes);

// --------------------------------------------------
// 6. ERROR HANDLING
// --------------------------------------------------

app.use(notFound);
app.use(errorHandler);

// --------------------------------------------------
// 7. SERVER STARTUP
// --------------------------------------------------

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("--------------------------------------");
      console.log("       CAMPUS CONNECT SERVER");
      console.log("--------------------------------------");
      console.log(`Server running on port ${PORT}`);
      console.log(`Local API: http://localhost:${PORT}`);
      console.log(`Health Check: http://localhost:${PORT}/api/health`);
      console.log("MongoDB connected successfully");
      console.log("--------------------------------------");
    });
  } catch (error) {
    console.error("Failed to start Campus Connect:", error.message);
    process.exit(1);
  }
};

startServer();
