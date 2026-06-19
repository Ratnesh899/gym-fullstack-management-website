const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { eq, and, gte } = require("drizzle-orm");
const db = require("../db");
const { usersTable, refreshTokensTable, gymsTable, paymentSettingsTable } = require("../models");
const { isValidEmail, sanitizeString } = require("../utils/validation");
const asyncHandler = require("../utils/asyncHandler");

const JWT_SECRET = process.env.JWT_SECRET || "fallback-dev-secret-change-in-production";
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || "fallback-refresh-secret";
const JWT_EXPIRES_IN = "7d";
const REFRESH_EXPIRES_IN_DAYS = 30;

function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, gymId: user.gymId },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

async function generateRefreshToken(user) {
  const token = crypto.randomBytes(40).toString("hex");
  const expiresAt = new Date(Date.now() + REFRESH_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(refreshTokensTable).values({ userId: user.id, token, expiresAt });
  return token;
}

function sanitizeUser(user) {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    gymId: user.gymId,
    phone: user.phone,
    emailVerified: user.emailVerified,
  };
}

exports.register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, phone, gymId } = req.body;
  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ error: "firstName, lastName, email, and password are required" });
  }
  const trimmedEmail = sanitizeString(email);
  if (!trimmedEmail || !isValidEmail(trimmedEmail)) return res.status(400).json({ error: "A valid email is required" });
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, trimmedEmail)).limit(1);
  if (existing.length > 0) return res.status(409).json({ error: "A user with this email already exists" });
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  const [newUser] = await db.insert(usersTable).values({
    firstName: sanitizeString(firstName), lastName: sanitizeString(lastName),
    email: trimmedEmail, password: hashedPassword, phone: sanitizeString(phone), gymId,
  }).returning();
  const accessToken = generateAccessToken(newUser);
  const refreshToken = await generateRefreshToken(newUser);
  res.status(201).json({ accessToken, refreshToken, user: sanitizeUser(newUser) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
  const trimmedEmail = sanitizeString(email);
  if (!trimmedEmail || !isValidEmail(trimmedEmail)) return res.status(400).json({ error: "A valid email is required" });
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, trimmedEmail)).limit(1);
  if (!user) return res.status(401).json({ error: "Invalid email or password" });
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(401).json({ error: "Invalid email or password" });
  const accessToken = generateAccessToken(user);
  const refreshToken = await generateRefreshToken(user);
  res.json({ accessToken, refreshToken, user: sanitizeUser(user) });
});

exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: "Refresh token required" });
  const [stored] = await db.select().from(refreshTokensTable).where(
    and(eq(refreshTokensTable.token, refreshToken), gte(refreshTokensTable.expiresAt, new Date()))
  ).limit(1);
  if (!stored) return res.status(401).json({ error: "Invalid or expired refresh token" });
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, stored.userId)).limit(1);
  if (!user) return res.status(401).json({ error: "User not found" });
  await db.delete(refreshTokensTable).where(eq(refreshTokensTable.id, stored.id));
  const accessToken = generateAccessToken(user);
  const newRefreshToken = await generateRefreshToken(user);
  res.json({ accessToken, refreshToken: newRefreshToken, user: sanitizeUser(user) });
});

exports.getMe = asyncHandler(async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return res.status(401).json({ error: "No token provided" });
  try {
    const decoded = jwt.verify(authHeader.split(" ")[1], JWT_SECRET);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, decoded.id)).limit(1);
    if (!user) return res.status(401).json({ error: "User not found" });
    return res.json({ user: sanitizeUser(user) });
  } catch { return res.status(401).json({ error: "Invalid or expired token" }); }
});

exports.logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    await db.delete(refreshTokensTable).where(eq(refreshTokensTable.token, refreshToken));
  }
  res.json({ message: "Logged out successfully" });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });
  const trimmedEmail = sanitizeString(email);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, trimmedEmail)).limit(1);
  if (!user) return res.json({ message: "If that email exists, a reset link has been sent" });
  const resetToken = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 60 * 60 * 1000);
  await db.update(usersTable).set({ resetPasswordToken: resetToken, resetPasswordExpires: expires }).where(eq(usersTable.id, user.id));
  const resetUrl = `${process.env.CORS_ORIGIN || "http://localhost:5173"}/reset-password?token=${resetToken}`;
  // In production, send email via nodemailer/sendgrid
  console.log(`[DEV] Password reset link for ${user.email}: ${resetUrl}`);
  res.json({ message: "If that email exists, a reset link has been sent", devResetUrl: process.env.NODE_ENV !== "production" ? resetUrl : undefined });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) return res.status(400).json({ error: "Token and password are required" });
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
  const [user] = await db.select().from(usersTable).where(
    and(eq(usersTable.resetPasswordToken, token), gte(usersTable.resetPasswordExpires, new Date()))
  ).limit(1);
  if (!user) return res.status(400).json({ error: "Invalid or expired reset token" });
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  await db.update(usersTable).set({ password: hashedPassword, resetPasswordToken: null, resetPasswordExpires: null }).where(eq(usersTable.id, user.id));
  res.json({ message: "Password reset successful" });
});

exports.verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: "Verification token required" });
  const [user] = await db.select().from(usersTable).where(eq(usersTable.emailVerificationToken, token)).limit(1);
  if (!user) return res.status(400).json({ error: "Invalid verification token" });
  await db.update(usersTable).set({ emailVerified: true, emailVerificationToken: null }).where(eq(usersTable.id, user.id));
  res.json({ message: "Email verified successfully" });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ error: "Authentication required" });
  const { firstName, lastName, phone } = req.body;
  const update = {};
  if (firstName !== undefined) update.firstName = sanitizeString(firstName);
  if (lastName !== undefined) update.lastName = sanitizeString(lastName);
  if (phone !== undefined) update.phone = sanitizeString(phone);
  const [user] = await db.update(usersTable).set(update).where(eq(usersTable.id, userId)).returning();
  return res.json({ user: sanitizeUser(user) });
});

exports.getUserGyms = asyncHandler(async (req, res) => {
  const gyms = await db.select().from(gymsTable);
  return res.json(gyms);
});
