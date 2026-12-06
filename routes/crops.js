const router = require("express").Router();
const Crop = require("../database/models/Crop");

router.get("/", async (req, res, next) => {
  try {
    const crops = await Crop.find({}, "name shortName aliases").sort({ name: 1 }).lean();
    res.json({ ok: true, crops });
  } catch (error) { next(error); }
});

router.get("/search", async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim().toLowerCase();
    if (!q) return res.status(400).json({ ok: false, matches: [], message: "Enter a crop name." });
    const crops = await Crop.find({
      $or: [
        { name: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
        { aliases: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } }
      ]
    }).limit(20).lean();
    res.json({ ok: true, matches: crops });
  } catch (error) { next(error); }
});

module.exports = router;
