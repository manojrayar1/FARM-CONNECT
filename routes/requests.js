const router = require("express").Router();
const MachineryRequest = require("../database/models/MachineryRequest");
const Owner = require("../database/models/Owner");

const REQUEST_FIELDS = [
  "farmerName",
  "phone",
  "equipment",
  "rentalType",
  "requestDate",
  "location",
  "details"
];

function cleanText(value) {
  return String(value || "").trim();
}

function normalizeLocation(value) {
  return cleanText(value).toLowerCase().replace(/[^a-z0-9]/g, "");
}

// Hourly and daily requests use the owner's Rent availability.
// Lease requests require the owner's Lease availability.
function requiredOwnerAvailability(rentalType) {
  return rentalType === "Lease" ? "Lease" : "Rent";
}

function locationMatchScore(ownerVillage, requestLocation) {
  const village = normalizeLocation(ownerVillage);
  const location = normalizeLocation(requestLocation);

  if (!village || !location) return 0;
  if (village === location) return 3;
  if (location.includes(village) || village.includes(location)) return 2;
  return 0;
}

async function findMatchingOwner(payload) {
  const availability = requiredOwnerAvailability(payload.rentalType);

  const candidates = await Owner.find({
    isActive: true,
    equipment: payload.equipment,
    availableFor: availability
  }).sort({ createdAt: 1 }).lean();

  if (!candidates.length) return null;

  // Prefer a listing whose village is mentioned in the farmer's location.
  // If none is an exact/textual location match, use the first active compatible listing.
  candidates.sort((a, b) =>
    locationMatchScore(b.village, payload.location) -
    locationMatchScore(a.village, payload.location)
  );

  return candidates[0];
}

router.post("/", async (req, res, next) => {
  try {
    const payload = {};
    for (const key of REQUEST_FIELDS) {
      if (req.body && req.body[key] !== undefined) {
        payload[key] = typeof req.body[key] === "string"
          ? req.body[key].trim()
          : req.body[key];
      }
    }

    const errors = {};
    for (const key of [
      "farmerName", "phone", "equipment",
      "rentalType", "requestDate", "location"
    ]) {
      if (!cleanText(payload[key])) {
        errors[key] = `${key} is required.`;
      }
    }

    if (payload.phone && !/^[0-9+\-\s]{7,15}$/.test(payload.phone)) {
      errors.phone = "Enter a valid phone number.";
    }

    if (payload.requestDate && Number.isNaN(Date.parse(payload.requestDate))) {
      errors.requestDate = "Enter a valid required date.";
    }

    if (
      payload.requestDate &&
      !Number.isNaN(Date.parse(payload.requestDate)) &&
      new Date(payload.requestDate + "T00:00:00") < new Date(new Date().toDateString())
    ) {
      errors.requestDate = "Required date cannot be in the past.";
    }

    if (Object.keys(errors).length) {
      return res.status(400).json({
        ok: false,
        message: "Please correct the request details.",
        errors
      });
    }

    // Find an active owner before saving, then persist the assignment with the request.
    const owner = await findMatchingOwner(payload);

    const saved = await MachineryRequest.create({
      ...payload,
      assignedOwner: owner ? owner._id : null,
      assignedAt: owner ? new Date() : null,
      dispatchStatus: owner ? "assigned" : "unassigned",
      status: owner ? "assigned" : "pending"
    });

    const ownerDetails = owner ? {
      id: owner._id,
      name: owner.name,
      equipment: owner.equipment,
      model: owner.model,
      village: owner.village,
      phone: owner.phone,
      ratePerHour: owner.ratePerHour
    } : null;

    return res.status(201).json({
      ok: true,
      requestId: saved._id,
      assigned: Boolean(owner),
      owner: ownerDetails,
      message: owner
        ? `Your request was saved and assigned to ${owner.name} (${owner.village}). Please contact the owner using the details shown.`
        : "Your request was saved, but no active owner currently matches this equipment and rental type. It remains pending."
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        ok: false,
        message: "Please check the submitted details.",
        errors: Object.fromEntries(
          Object.entries(error.errors).map(([key, value]) => [key, value.message])
        )
      });
    }

    next(error);
  }
});

module.exports = router;
