const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const errorHandler = require("./middlewares/errorHandler.middleware");

const connectDB = require("./config/db");

const app = express();

// Ensure DB is connected before processing requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// --- Core middleware ---
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length
      ? (origin, cb) => {
          // Allow requests with no origin (curl, Postman, server-to-server)
          if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
          cb(new Error(`CORS: origin '${origin}' not allowed`));
        }
      : true, // dev fallback: allow all
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// --- Health check ---
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});


// --- API routes (v1) ---
const apiRoutes = require("./routes");
app.use("/api/v1", apiRoutes);

// --- 404 handler (catches unknown routes) ---
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// --- Global error handler (must be mounted LAST) ---
app.use(errorHandler);

module.exports = app;
