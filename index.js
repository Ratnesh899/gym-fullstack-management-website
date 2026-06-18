require("dotenv/config");

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const logger = require("./utils/logger");

const app = express();

const PORT = 8000;

const memberRouter = require("./routes/member.routes");
const membershipPlanRouter = require("./routes/membershipPlan.routes");
const trainerRouter = require("./routes/trainer.routes");
const classRouter = require("./routes/class.routes");
const attendanceRouter = require("./routes/attendance.routes");
const memberMembershipRouter = require("./routes/memberMembership.routes");

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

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

app.use("/members/:memberId/memberships", memberMembershipRouter);
app.use("/members", memberRouter);
app.use("/membership-plans", membershipPlanRouter);
app.use("/trainers", trainerRouter);
app.use("/classes", classRouter);
app.use("/attendance", attendanceRouter);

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
