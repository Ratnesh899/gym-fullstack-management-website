const { membersTable } = require("./member.model");
const { membershipPlansTable } = require("./membershipPlan.model");
const { memberMembershipsTable } = require("./memberMembership.model");
const { trainersTable } = require("./trainer.model");
const { classesTable } = require("./class.model");
const { attendanceTable } = require("./attendance.model");

module.exports = {
  membersTable,
  membershipPlansTable,
  memberMembershipsTable,
  trainersTable,
  classesTable,
  attendanceTable,
};
