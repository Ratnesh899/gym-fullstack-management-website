const { pgTable, uuid, varchar, text, timestamp, numeric, foreignKey } = require("drizzle-orm/pg-core");
const { gymsTable } = require("./gym.model");

const competitorGymsTable = pgTable("competitor_gyms", {
  id: uuid("id").primaryKey().defaultRandom(),
  gymId: uuid("gym_id").references(() => gymsTable.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 200 }).notNull(),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  area: varchar("area", { length: 100 }),
  pincode: varchar("pincode", { length: 10 }),
  latitude: numeric("latitude", { precision: 9, scale: 6 }),
  longitude: numeric("longitude", { precision: 9, scale: 6 }),
  rating: numeric("rating", { precision: 2, scale: 1 }),
  distanceKm: numeric("distance_km", { precision: 6, scale: 2 }),
  monthlyPrice: numeric("monthly_price", { precision: 8, scale: 2 }),
  quarterlyPrice: numeric("quarterly_price", { precision: 8, scale: 2 }),
  yearlyPrice: numeric("yearly_price", { precision: 8, scale: 2 }),
  facilities: text("facilities"),
  source: varchar("source", { length: 20 }).default("manual").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

module.exports = { competitorGymsTable };
