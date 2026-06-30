const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const rateLimit = require("express-rate-limit");

const db = require("./config/db");
const errorHandler = require("./middlewares/errorMiddleware");

const app = express();
const PORT = process.env.PORT || 10000;

// 1. CORS Configuration
const allowedOrigins = [
  "http://localhost:3000",
  "https://aura-gallery-git-main-auragallery.vercel.app",
  process.env.FRONTEND_URL
].filter(Boolean);

const corsOptions = {
  origin: allowedOrigins,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

// 2. Global Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Limit each IP to 100 requests per window
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many requests from this IP, please try again after 15 minutes.",
  },
});
app.use(globalLimiter);

// 2. Database Health Verification Route
app.get("/api/health", async (req, res) => {
  try {
    const result = await db.query("SELECT NOW()");
    res.status(200).json({
      success: true,
      message: "Aura Gallery Server is healthy.",
      databaseTime: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed.",
      error: error.message,
    });
  }
});

// 3. Map API Routes (controllers/routes will be written in Step 3)
// We declare them here. Express will load them dynamically if files exist.
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/artworks", require("./routes/artworkRoutes"));
app.use("/api/artists", require("./routes/artistRoutes"));
app.use("/api/auctions", require("./routes/auctionRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

// 4. Global Error Handler Middleware
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(
    `[Server] Aura Gallery backend running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`,
  );
});
