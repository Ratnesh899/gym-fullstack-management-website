const jwt = require("jsonwebtoken");
const { eq } = require("drizzle-orm");
const db = require("../db");
const { usersTable } = require("../models");

const JWT_SECRET = process.env.JWT_SECRET || "fallback-dev-secret-change-in-production";

async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, decoded.id)).limit(1);

    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    db.select().from(usersTable).where(eq(usersTable.id, decoded.id)).limit(1).then((rows) => {
      if (rows.length > 0) {
        req.user = {
          id: rows[0].id,
          email: rows[0].email,
          role: rows[0].role,
          firstName: rows[0].firstName,
          lastName: rows[0].lastName,
        };
      }
      next();
    }).catch(() => next());
  } catch {
    next();
  }
}

module.exports = { authenticate, optionalAuth };
