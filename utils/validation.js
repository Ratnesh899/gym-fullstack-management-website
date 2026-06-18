const { eq } = require("drizzle-orm");

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidUUID(str) {
  return typeof str === "string" && uuidRegex.test(str);
}

function isValidEmail(str) {
  return typeof str === "string" && emailRegex.test(str.trim());
}

const VALID_STATUSES = ["active", "inactive", "expired", "cancelled"];

function requireFields(body, fields) {
  const missing = [];
  for (const field of fields) {
    const value = body[field];
    if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) {
      missing.push(field);
    }
  }
  if (missing.length > 0) {
    const err = new Error(`${missing.join(", ")} is required`);
    err.statusCode = 400;
    err.fieldErrors = missing.map((f) => ({ field: f, message: `${f} is required` }));
    throw err;
  }
}

function parsePagination(query) {
  let page = Math.max(1, parseInt(query.page, 10) || 1);
  let limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  return { page, limit, offset: (page - 1) * limit };
}

function sanitizeString(value) {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

function sanitizeBody(body, fields) {
  const sanitized = {};
  for (const field of fields) {
    if (body[field] !== undefined) {
      sanitized[field] = sanitizeString(body[field]);
    }
  }
  return sanitized;
}

function validateStatus(status) {
  if (!VALID_STATUSES.includes(status)) {
    const err = new Error(`status must be one of: ${VALID_STATUSES.join(", ")}`);
    err.statusCode = 400;
    throw err;
  }
}

async function requireExists(db, table, id, label) {
  const rows = await db.select().from(table).where(eq(table.id, id));
  if (rows.length === 0) {
    const err = new Error(`${label} not found`);
    err.statusCode = 404;
    throw err;
  }
  return rows[0];
}

module.exports = {
  isValidUUID, isValidEmail, requireFields, parsePagination,
  sanitizeString, sanitizeBody, validateStatus, requireExists, VALID_STATUSES,
};
