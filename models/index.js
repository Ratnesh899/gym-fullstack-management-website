const { membersTable } = require("./member.model");
const { membershipPlansTable } = require("./membershipPlan.model");
const { memberMembershipsTable } = require("./memberMembership.model");
const { trainersTable } = require("./trainer.model");
const { classesTable } = require("./class.model");
const { attendanceTable } = require("./attendance.model");
const { usersTable } = require("./user.model");
const { paymentsTable } = require("./payment.model");
const { invoicesTable } = require("./invoice.model");
const { gymsTable } = require("./gym.model");
const { paymentSettingsTable } = require("./paymentSettings.model");
const { refreshTokensTable } = require("./refreshToken.model");
const { exercisesTable } = require("./exercise.model");
const { couponsTable } = require("./coupon.model");
const { notificationsTable } = require("./notification.model");
const { classBookingsTable } = require("./classBooking.model");
const { auditLogsTable } = require("./auditLog.model");
const { competitorGymsTable } = require("./competitorGym.model");
const { paymentAuditLogsTable } = require("./paymentAuditLog.model");

module.exports = {
  membersTable,
  membershipPlansTable,
  memberMembershipsTable,
  trainersTable,
  classesTable,
  attendanceTable,
  usersTable,
  paymentsTable,
  invoicesTable,
  gymsTable,
  paymentSettingsTable,
  refreshTokensTable,
  exercisesTable,
  couponsTable,
  notificationsTable,
  classBookingsTable,
  auditLogsTable,
  competitorGymsTable,
  paymentAuditLogsTable,
};
