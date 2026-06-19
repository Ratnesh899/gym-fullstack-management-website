const { pgTable, uuid, varchar, text, timestamp, numeric } = require("drizzle-orm/pg-core");

const exercisesTable = pgTable("exercises", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 200 }).notNull(),
  muscleGroup: varchar("muscle_group", { length: 100 }),
  category: varchar("category", { length: 30 }),
  equipment: varchar("equipment", { length: 100 }),
  difficulty: varchar("difficulty", { length: 20 }),
  instructions: text("instructions"),
  commonMistakes: text("common_mistakes"),
  safetyTips: text("safety_tips"),
  caloriesBurnedPerMinute: numeric("calories_burned_per_minute", { precision: 6, scale: 2 }),
  imageUrl: text("image_url"),
  videoUrl: text("video_url"),
  videoEmbedUrl: text("video_embed_url"),
  youtubeUrl: text("youtube_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

module.exports = { exercisesTable };
