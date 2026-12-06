require("dotenv").config();

const express = require("express");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoose = require("mongoose");
const connectDatabase = require("./database/connection");

const requestRoutes = require("./routes/requests");
const cropRoutes = require("./routes/crops");
const ownerRoutes = require("./routes/owners");
const chatRoutes = require("./routes/chat");

const app = express();
const PORT = process.env.PORT || 5000;

// The supplied frontend contains inline scripts and styles, so explicitly allow
// those while retaining Helmet's other security headers.
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      fontSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://en.wikipedia.org"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: null
    }
  },
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(express.json({ limit: "3mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use("/api/chat", rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many chat requests. Please wait a minute and try again." }
}));

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    message: "FarmConnect backend is running",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
});

app.use("/api/requests", requestRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/owners", ownerRoutes);
app.use("/api/chat", chatRoutes);

const ALLOWED_DISTRICTS = new Set([
  "Bagalkot", "Ballari", "Belagavi", "Bengaluru Rural",
  "Bengaluru Urban", "Bidar", "Chamarajanagar",
  "Chikkaballapur", "Chikkamagaluru", "Chitradurga",
  "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag",
  "Hassan", "Haveri", "Kalaburagi", "Kodagu", "Kolar",
  "Koppal", "Mandya", "Mysuru", "Raichur", "Ramanagara",
  "Shivamogga", "Tumakuru", "Udupi", "Uttara Kannada",
  "Vijayapura", "Yadgir"
]);

const priceCache = new Map(); // district -> { at, payload }
const PRICE_TTL = 10 * 60 * 1000; // 10 minutes

async function fetchMandi(url) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(20000)
      });
      if (!response.ok) {
        throw new Error("Market API request failed: " + response.status);
      }
      return await response.json();
    } catch (error) {
      if (attempt === 2) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}

app.get("/api/market-prices", async (req, res) => {
  const district = String(req.query.district || "Mysuru").trim();

  if (!ALLOWED_DISTRICTS.has(district)) {
    return res.status(400).json({
      error: "Please select a valid Karnataka district."
    });
  }

  const cached = priceCache.get(district);
  if (cached && Date.now() - cached.at < PRICE_TTL) {
    return res.json(cached.payload);
  }

  try {
    const url = new URL("https://api.dharun.dev/v1/mandi");
    url.searchParams.set("state", "Karnataka");
    url.searchParams.set("district", district);
    url.searchParams.set("limit", "1000");

    const payload = await fetchMandi(url);
    const sourceRows = Array.isArray(payload.data) ? payload.data : [];
    console.log("DEBUG rows:", sourceRows.length, JSON.stringify(sourceRows[0] || payload).slice(0, 600));

    const records = sourceRows
      .filter(row =>
        String(row.state || "").toLowerCase() === "karnataka" &&
        String(row.district || "").toLowerCase() === district.toLowerCase()
      )
      .map(row => ({
        commodity: row.commodity,
        modal_price: Number(row.modal_price),
        min_price: Number(row.min_price),
        max_price: Number(row.max_price),
        market: row.market,
        district: row.district,
        state: row.state,
        arrival_date: row.arrival_date
      }))
      .filter(row =>
        row.commodity &&
        Number.isFinite(row.modal_price) &&
        row.modal_price > 0
      );

    const dates = records
      .map(row => row.arrival_date)
      .filter(Boolean)
      .sort();

    const result = {
      records,
      district,
      date: dates.at(-1) || "",
      source: "AGMARKNET via India API"
    };

    priceCache.set(district, { at: Date.now(), payload: result });
    res.set("Cache-Control", "no-store");
    res.json(result);

  } catch (error) {
    console.error("Market price error:", error.message);

    if (cached) {
      return res.json({ ...cached.payload, stale: true });
    }

    res.status(502).json({
      error: "Could not retrieve mandi prices. Please retry."
    });
  }
});

const frontendPath = path.join(__dirname, "frontend");
app.use(express.static(frontendPath));
app.get("/", (req, res) => res.sendFile(path.join(frontendPath, "index.html")));

app.use("/api", (req, res) => {
  res.status(404).json({ ok: false, message: "API endpoint not found." });
});

app.use((err, req, res, next) => {
  console.error("Backend error:", err);
  res.status(err.status || 500).json({
    ok: false,
    message: process.env.NODE_ENV === "production"
      ? "An internal server error occurred."
      : err.message
  });
});

async function start() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is missing. Copy .env.example to .env and add your Atlas connection string.");
    process.exit(1);
  }
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`FarmConnect running at http://localhost:${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  }
}

start();
