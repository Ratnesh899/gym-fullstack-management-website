const { Pool } = require("pg");
const pool = new Pool({
  user: "ratnesh",
  password: "1234",
  host: "localhost",
  database: "gym-management",
  port: 5432,
});

async function run() {
  try {
    await pool.query("ALTER TABLE payments ADD COLUMN IF NOT EXISTS paid_at TIMESTAMP");
    console.log("paid_at column added");
    await pool.query("ALTER TABLE payments ADD COLUMN IF NOT EXISTS paid_by UUID REFERENCES users(id) ON DELETE SET NULL");
    console.log("paid_by column added");
  } catch (e) {
    console.error("Migration error:", e.message);
  } finally {
    await pool.end();
  }
}

run();
