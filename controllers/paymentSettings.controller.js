const { eq } = require("drizzle-orm");
const db = require("../db");
const { paymentSettingsTable } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, sanitizeString } = require("../utils/validation");

const UPI_REGEX = /^[a-zA-Z0-9.\-_]{2,49}@[a-zA-Z]{2,49}$/;

exports.getPaymentSettings = asyncHandler(async (req, res) => {
  const gymId = req.params.gymId || req.user?.gymId;
  if (!gymId) return res.status(400).json({ error: "Gym ID is required" });
  let [settings] = await db.select().from(paymentSettingsTable).where(eq(paymentSettingsTable.gymId, gymId));
  if (!settings) {
    [settings] = await db.insert(paymentSettingsTable).values({
      gymId, upiId: "mishrahappy297@oksbi", upiDisplayName: "Ratnesh Mishra Gym Management", isActive: true,
    }).returning();
  }
  return res.json(settings);
});

exports.updatePaymentSettings = asyncHandler(async (req, res) => {
  const gymId = req.params.gymId || req.user?.gymId;
  if (!gymId) return res.status(400).json({ error: "Gym ID is required" });
  const { upiId, upiDisplayName, isActive } = req.body;
  if (upiId !== undefined) {
    const trimmed = sanitizeString(upiId);
    if (!trimmed || !UPI_REGEX.test(trimmed)) return res.status(400).json({ error: "Invalid UPI ID format" });
  }
  const update = { updatedAt: new Date(), updatedBy: req.user?.id };
  if (upiId !== undefined) update.upiId = sanitizeString(upiId);
  if (upiDisplayName !== undefined) update.upiDisplayName = sanitizeString(upiDisplayName);
  if (isActive !== undefined) update.isActive = isActive;
  const [existing] = await db.select().from(paymentSettingsTable).where(eq(paymentSettingsTable.gymId, gymId));
  let settings;
  if (!existing) {
    [settings] = await db.insert(paymentSettingsTable).values({
      gymId, upiId: upiId || "mishrahappy297@oksbi", upiDisplayName: upiDisplayName || "Gym Management",
      isActive: isActive !== undefined ? isActive : true, updatedBy: req.user?.id,
    }).returning();
  } else {
    [settings] = await db.update(paymentSettingsTable).set(update).where(eq(paymentSettingsTable.gymId, gymId)).returning();
  }
  return res.json(settings);
});
