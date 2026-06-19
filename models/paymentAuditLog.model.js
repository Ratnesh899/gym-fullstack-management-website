const { pgTable, uuid, varchar, text, timestamp } = require("drizzle-orm/pg-core");
const { paymentsTable } = require("./payment.model");
const { usersTable } = require("./user.model");

const paymentAuditLogsTable = pgTable("payment_audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  paymentId: uuid("payment_id").notNull().references(() => paymentsTable.id, { onDelete: "cascade" }),
  action: varchar("action", { length: 50 }).notNull(),
  oldStatus: varchar("old_status", { length: 20 }),
  newStatus: varchar("new_status", { length: 20 }),
  performedBy: uuid("performed_by").references(() => usersTable.id, { onDelete: "set null" }),
  message: text("message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

module.exports = { paymentAuditLogsTable };
