const { pgTable, uuid, varchar, timestamp, boolean } = require("drizzle-orm/pg-core");
const { gymsTable } = require("./gym.model");

const paymentSettingsTable = pgTable("payment_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  gymId: uuid("gym_id")
    .references(() => gymsTable.id, { onDelete: "cascade" })
    .notNull().unique(),
  upiId: varchar("upi_id", { length: 255 }).notNull(),
  upiDisplayName: varchar("upi_display_name", { length: 200 }),
  isActive: boolean("is_active").default(true).notNull(),
  updatedBy: uuid("updated_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

module.exports = { paymentSettingsTable };
