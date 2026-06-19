require("dotenv/config");

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const logger = require("./utils/logger");

// --- Gate: AI API key required ---
if (!process.env.GROQ_API_KEY && !process.env.GEMINI_API_KEY) {
  logger.error("Missing AI API key: set GROQ_API_KEY or GEMINI_API_KEY in .env");
  process.exit(1);
}
if (process.env.GROQ_API_KEY) logger.info("GROQ_API_KEY detected — AI features enabled (Groq)");
else if (process.env.GEMINI_API_KEY) logger.info("GEMINI_API_KEY detected — AI features enabled (Gemini)");

const app = express();

const PORT = 8000;

const authRouter = require("./routes/auth.routes");
const memberRouter = require("./routes/member.routes");
const membershipPlanRouter = require("./routes/membershipPlan.routes");
const trainerRouter = require("./routes/trainer.routes");
const classRouter = require("./routes/class.routes");
const attendanceRouter = require("./routes/attendance.routes");
const memberMembershipRouter = require("./routes/memberMembership.routes");
const paymentRouter = require("./routes/payment.routes");
const invoiceRouter = require("./routes/invoice.routes");
const billingRouter = require("./routes/billing.routes");
const gymRouter = require("./routes/gym.routes");
const paymentSettingsRouter = require("./routes/paymentSettings.routes");
const exerciseRouter = require("./routes/exercise.routes");
const couponRouter = require("./routes/coupon.routes");
const notificationRouter = require("./routes/notification.routes");
const classBookingRouter = require("./routes/classBooking.routes");
const auditLogRouter = require("./routes/auditLog.routes");
const aiRouter = require("./routes/ai.routes");
const marketRouter = require("./routes/market.routes");

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({ message: "Gym Management API", version: "1.0.0" });
});

app.get("/health", async (req, res) => {
  try {
    const { pool } = require("./db");
    const client = await pool.connect();
    await client.query("SELECT 1");
    client.release();
    res.json({ status: "ok", database: "connected" });
  } catch {
    res.status(503).json({ status: "error", database: "disconnected" });
  }
});

app.use("/auth", authRouter);
app.use("/members/:memberId/memberships", memberMembershipRouter);
app.use("/members", memberRouter);
app.use("/membership-plans", membershipPlanRouter);
app.use("/trainers", trainerRouter);
app.use("/classes", classRouter);
app.use("/attendance", attendanceRouter);
app.use("/payments", paymentRouter);
app.use("/invoices", invoiceRouter);
app.use("/billing", billingRouter);
app.use("/gyms", gymRouter);
app.use("/payment-settings", paymentSettingsRouter);
app.use("/exercises", exerciseRouter);
app.use("/coupons", couponRouter);
app.use("/notifications", notificationRouter);
app.use("/class-bookings", classBookingRouter);
app.use("/audit-logs", auditLogRouter);
app.use("/ai", aiRouter);
app.use("/market", marketRouter);

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.fieldErrors && { fields: err.fieldErrors }),
    });
  }

  const pgErrorCode = err.code || (err.cause && err.cause.code) || (err.errors && err.errors[0] && err.errors[0].code);

  if (pgErrorCode === "23503") {
    return res.status(400).json({ error: "Cannot delete: this record is referenced by other records." });
  }

  if (pgErrorCode === "23505") {
    return res.status(409).json({ error: "Duplicate value. This record already exists." });
  }

  if (pgErrorCode === "22P02") {
    return res.status(400).json({ error: "Invalid UUID format." });
  }

  logger.error(`[${req.method} ${req.path}]`, err.message || err);
  return res.status(500).json({ error: "Internal server error" });
});

const server = app.listen(PORT, () => {
  logger.info(`Gym Management API is running on port ${PORT}`);
  const { initSocket } = require("./utils/socket");
  initSocket(server);
  logger.info("Socket.io initialized");
});

process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);

async function gracefulShutdown() {
  logger.info("Shutting down gracefully...");
  server.close(() => {
    const { pool } = require("./db");
    pool.end().then(() => {
      logger.info("Pool connections closed");
      process.exit(0);
    });
  });
}
