
const router = require("express").Router();
const Owner = require("../database/models/Owner");

// GET: Retrieve registered machinery owners
router.get("/", async (req, res, next) => {
  try {
    const owners = await Owner.find({ isActive: true })
      .select("-__v")
      .sort({ equipment: 1, village: 1 })
      .lean();

    res.json({ ok: true, owners });
  } catch (error) {
    next(error);
  }
});

// POST: Register owner and save machinery photo
router.post("/", async (req, res, next) => {
  try {
    const {
      name,
      equipment,
      model,
      village,
      phone,
      ratePerHour,
      availableFor,
      photoDataUrl
    } = req.body;

    if (
      !name || !equipment || !model ||
      !village || !phone || ratePerHour === undefined
    ) {
      return res.status(400).json({
        ok: false,
        message: "Please provide all required owner details."
      });
    }

    const rate = Number(ratePerHour);

    if (!Number.isFinite(rate) || rate < 0) {
      return res.status(400).json({
        ok: false,
        message: "Please enter a valid hourly rate."
      });
    }

    const phoneNumber = String(phone).trim();

    if (!/^[0-9]{10}$/.test(phoneNumber)) {
      return res.status(400).json({
        ok: false,
        message: "Please enter a valid 10-digit phone number."
      });
    }

    // Validate the compressed machinery photo
    const safePhotoDataUrl = photoDataUrl || "";

if (
  safePhotoDataUrl &&
  (
    typeof safePhotoDataUrl !== "string" ||
    !safePhotoDataUrl.startsWith("data:image/jpeg;base64,") ||
    safePhotoDataUrl.length > 2 * 1024 * 1024
  )
) {
  return res.status(400).json({
    ok: false,
    message: "Please upload a valid machinery photo under 2 MB."
  });
}
    const owner = await Owner.create({
      name: String(name).trim(),
      equipment: String(equipment).trim(),
      model: String(model).trim(),
      village: String(village).trim(),
      phone: phoneNumber,
      ratePerHour: rate,
      availableFor: Array.isArray(availableFor)
        ? availableFor
        : ["Rent"],
      photoDataUrl: safePhotoDataUrl,
      isActive: true
    });

    res.status(201).json({
      ok: true,
      message: "Machinery owner and photo saved successfully.",
      owner
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
