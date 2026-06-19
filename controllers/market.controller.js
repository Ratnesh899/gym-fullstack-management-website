const { eq, or, ilike, sql, and, desc } = require("drizzle-orm");
const db = require("../db");
const { competitorGymsTable } = require("../models");
const asyncHandler = require("../utils/asyncHandler");
const { requireFields, isValidUUID, parsePagination, sanitizeString } = require("../utils/validation");
const { searchGyms } = require("../services/googlePlacesService");
const { analyzeCompetitorPrices } = require("../services/pricingAnalysisService");

exports.getAllCompetitors = asyncHandler(async (req, res) => {
  const { search, city, area, source } = req.query;
  const { limit, offset } = parsePagination(req.query);
  const conditions = [];

  if (search) {
    const p = `%${search.trim()}%`;
    conditions.push(or(
      ilike(competitorGymsTable.name, p),
      ilike(competitorGymsTable.city, p),
      ilike(competitorGymsTable.area, p),
      ilike(competitorGymsTable.address, p),
    ));
  }
  if (city) conditions.push(ilike(competitorGymsTable.city, `%${city}%`));
  if (area) conditions.push(ilike(competitorGymsTable.area, `%${area}%`));
  if (source) conditions.push(eq(competitorGymsTable.source, source));

  const where = conditions.length ? and(...conditions) : undefined;
  const [data, countResult] = await Promise.all([
    db.select().from(competitorGymsTable).where(where).limit(limit).offset(offset).orderBy(desc(competitorGymsTable.createdAt)),
    db.select({ count: sql`count(*)` }).from(competitorGymsTable).where(where),
  ]);
  const total = Number(countResult[0].count);
  return res.json({ data, pagination: { page: offset / limit + 1, limit, total, totalPages: Math.ceil(total / limit) } });
});

exports.getCompetitorById = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid competitor ID" });
  const [competitor] = await db.select().from(competitorGymsTable).where(eq(competitorGymsTable.id, req.params.id));
  if (!competitor) return res.status(404).json({ error: "Competitor not found" });
  return res.json(competitor);
});

exports.createCompetitor = asyncHandler(async (req, res) => {
  requireFields(req.body, ["name"]);
  const { name, address, city, area, pincode, latitude, longitude, rating, distanceKm, monthlyPrice, quarterlyPrice, yearlyPrice, facilities, source, notes } = req.body;

  const [competitor] = await db.insert(competitorGymsTable).values({
    gymId: req.user?.gymId || null,
    name: sanitizeString(name),
    address: sanitizeString(address),
    city: sanitizeString(city),
    area: sanitizeString(area),
    pincode: sanitizeString(pincode),
    latitude,
    longitude,
    rating,
    distanceKm,
    monthlyPrice,
    quarterlyPrice,
    yearlyPrice,
    facilities,
    source: source || "manual",
    notes,
  }).returning();
  return res.status(201).json(competitor);
});

exports.updateCompetitor = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid competitor ID" });
  const allowedFields = ["name", "address", "city", "area", "pincode", "latitude", "longitude", "rating", "distanceKm", "monthlyPrice", "quarterlyPrice", "yearlyPrice", "facilities", "source", "notes"];
  const update = {};
  for (const f of allowedFields) {
    if (req.body[f] !== undefined) {
      update[f] = ["name", "address", "city", "area", "pincode", "notes"].includes(f) ? sanitizeString(req.body[f]) : req.body[f];
    }
  }
  if (Object.keys(update).length === 0) return res.status(400).json({ error: "No fields to update" });
  update.updatedAt = new Date();
  const [competitor] = await db.update(competitorGymsTable).set(update).where(eq(competitorGymsTable.id, req.params.id)).returning();
  if (!competitor) return res.status(404).json({ error: "Competitor not found" });
  return res.json(competitor);
});

exports.deleteCompetitor = asyncHandler(async (req, res) => {
  if (!isValidUUID(req.params.id)) return res.status(400).json({ error: "Invalid competitor ID" });
  const [competitor] = await db.delete(competitorGymsTable).where(eq(competitorGymsTable.id, req.params.id)).returning();
  if (!competitor) return res.status(404).json({ error: "Competitor not found" });
  return res.json({ message: "Competitor deleted" });
});

exports.searchNearbyPlaces = asyncHandler(async (req, res) => {
  const { city, area, pincode } = req.body;
  if (!city && !area && !pincode) {
    return res.status(400).json({ error: "Provide city, area, or pincode to search" });
  }
  const places = await searchGyms(city, area, pincode);
  if (!places) {
    return res.status(503).json({ error: "Google Places API key not configured. Enter competitors manually." });
  }
  return res.json({ places });
});

exports.analyzePricing = asyncHandler(async (req, res) => {
  const { city, area } = req.body;
  if (!city && !area) {
    return res.status(400).json({ error: "City or area is required for analysis" });
  }
  const conditions = [];
  if (city) conditions.push(ilike(competitorGymsTable.city, `%${city}%`));
  if (area) conditions.push(ilike(competitorGymsTable.area, `%${area}%`));
  const where = conditions.length ? and(...conditions) : undefined;
  const competitors = await db.select().from(competitorGymsTable).where(where);

  if (competitors.length === 0) {
    return res.status(400).json({ error: "No competitors found for this location. Add some first." });
  }

  const analysis = await analyzeCompetitorPrices(competitors, { city, area });
  if (!analysis.configured) return res.status(503).json({ error: analysis.error });
  if (analysis.error) return res.status(502).json({ error: "Groq API error: " + analysis.error });

  return res.json({
    analysis: analysis.analysis || analysis,
    disclaimer: "Estimated by AI — based on competitor analysis",
  });
});

exports.getMarketSummary = asyncHandler(async (req, res) => {
  const { city, area } = req.query;
  const conditions = [];
  if (city) conditions.push(ilike(competitorGymsTable.city, `%${city}%`));
  if (area) conditions.push(ilike(competitorGymsTable.area, `%${area}%`));
  const where = conditions.length ? and(...conditions) : undefined;

  const [data, stats] = await Promise.all([
    where ? db.select().from(competitorGymsTable).where(where) : db.select().from(competitorGymsTable),
    where
      ? db.select({
          avgMonthly: sql`ROUND(AVG(monthly_price), 0)`,
          minMonthly: sql`MIN(monthly_price)`,
          maxMonthly: sql`MAX(monthly_price)`,
          total: sql`count(*)`,
        }).from(competitorGymsTable).where(where)
      : db.select({
          avgMonthly: sql`ROUND(AVG(monthly_price), 0)`,
          minMonthly: sql`MIN(monthly_price)`,
          maxMonthly: sql`MAX(monthly_price)`,
          total: sql`count(*)`,
        }).from(competitorGymsTable),
  ]);

  const row = stats[0];
  return res.json({
    totalCompetitors: Number(row.total),
    avgMonthlyPrice: row.avgMonthly ? Number(row.avgMonthly) : null,
    cheapestMonthly: row.minMonthly ? Number(row.minMonthly) : null,
    premiumMonthly: row.maxMonthly ? Number(row.maxMonthly) : null,
    priceRange: row.avgMonthly
      ? { low: Number(row.minMonthly), high: Number(row.maxMonthly), average: Number(row.avgMonthly) }
      : null,
  });
});
