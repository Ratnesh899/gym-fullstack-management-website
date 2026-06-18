const db = require("../db");
const { memberMembershipsTable } = require("../models/memberMembership.model");
const { membersTable } = require("../models/member.model");
const { membershipPlansTable } = require("../models/membershipPlan.model");
const { eq, and } = require("drizzle-orm");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, validateStatus, requireExists } = require("../utils/validation");

exports.getMemberMemberships = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.memberId)) {
    return res.status(400).json({ error: "memberId must be a valid UUID" });
  }

  const memberships = await db
    .select()
    .from(memberMembershipsTable)
    .where(eq(memberMembershipsTable.memberId, req.params.memberId))
    .orderBy(memberMembershipsTable.startDate);

  return res.json({ data: memberships });
});

exports.assignPlan = asyncHandler(async (req, res) => {
  const { memberId } = req.params;

  if (!isValidUUID(memberId)) {
    return res.status(400).json({ error: "memberId must be a valid UUID" });
  }

  requireFields(req.body, ["planId"]);
  const { planId, endDate } = req.body;

  if (!isValidUUID(planId)) {
    return res.status(400).json({ error: "planId must be a valid UUID" });
  }

  const [member, plan] = await Promise.all([
    requireExists(db, membersTable, memberId, "Member"),
    requireExists(db, membershipPlansTable, planId, "Plan"),
  ]);

  let endDateTime;
  if (endDate) {
    endDateTime = new Date(endDate);
    if (isNaN(endDateTime.getTime())) {
      return res.status(400).json({ error: "endDate must be a valid date" });
    }
    if (endDateTime <= new Date()) {
      return res.status(400).json({ error: "endDate must be in the future" });
    }
  } else {
    endDateTime = new Date();
    endDateTime.setDate(endDateTime.getDate() + plan.durationDays);
  }

  const [existingActive] = await db
    .select()
    .from(memberMembershipsTable)
    .where(
      and(
        eq(memberMembershipsTable.memberId, memberId),
        eq(memberMembershipsTable.status, "active")
      )
    );

  if (existingActive) {
    return res.status(409).json({
      error: "Member already has an active membership",
      membership: existingActive,
    });
  }

  const [newMembership] = await db
    .insert(memberMembershipsTable)
    .values({ memberId, planId, endDate: endDateTime })
    .returning();

  return res.status(201).json({
    message: "Plan assigned successfully",
    membership: newMembership,
  });
});

exports.updateMembership = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) {
    return res.status(400).json({ error: "Invalid membership ID format" });
  }

  const { status, endDate } = req.body;

  const updateData = {};
  if (status !== undefined) {
    validateStatus(status);
    updateData.status = status;
  }
  if (endDate !== undefined) {
    const endDateTime = new Date(endDate);
    if (isNaN(endDateTime.getTime())) {
      return res.status(400).json({ error: "endDate must be a valid date" });
    }
    updateData.endDate = endDateTime;
  }

  if (Object.keys(updateData).length === 0) {
    return res.status(400).json({ error: "No valid fields provided for update" });
  }

  const [updatedMembership] = await db
    .update(memberMembershipsTable)
    .set(updateData)
    .where(eq(memberMembershipsTable.id, req.params.id))
    .returning();

  if (!updatedMembership) {
    return res.status(404).json({ error: "Membership record not found" });
  }

  return res.json({
    message: "Membership updated successfully",
    membership: updatedMembership,
  });
});
