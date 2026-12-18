const router = require("express").Router();
const crypto = require("crypto");
const mongoose = require("mongoose");

const MachineryRequest = require("../database/models/MachineryRequest");
const MachineryAgreement = require("../database/models/MachineryAgreement");
const Owner = require("../database/models/Owner");

const REQUEST_FIELDS = [
  "farmerName", "phone", "equipment", "rentalType",
  "requestDate", "location", "details"
];

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}
function validObjectId(value) {
  return mongoose.Types.ObjectId.isValid(value);
}
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}
function approvalPage(title, message, formHtml = "") {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(title)}</title><body style="font-family:Arial,sans-serif;background:#f3f7f2;padding:24px;color:#203b2d">
  <main style="max-width:560px;margin:7vh auto;background:#fff;padding:28px;border-radius:16px;box-shadow:0 8px 30px #183b2518">
  <h1 style="color:#24633f">FarmConnect</h1><h2>${escapeHtml(title)}</h2><p>${escapeHtml(message)}</p>${formHtml}
  </main></body></html>`;
}
function requiredAvailability(rentalType) {
  return rentalType === "Lease" ? "Lease" : "Rent";
}
function makeAgreementNumber() {
  const suffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `FC-AGR-${new Date().getFullYear()}-${suffix}`;
}

// Farmer books a specific owner from the Machinery Owners list.
// The Agreement ID is created immediately; the agreement remains locked pending owner approval.
router.post("/", async (req, res, next) => {
  try {
    const payload = {};
    for (const key of REQUEST_FIELDS) {
      if (req.body && req.body[key] !== undefined) {
        payload[key] = typeof req.body[key] === "string" ? req.body[key].trim() : req.body[key];
      }
    }

    const errors = {};
    for (const key of ["farmerName", "phone", "equipment", "rentalType", "requestDate", "location"]) {
      if (!cleanText(payload[key])) errors[key] = `${key} is required.`;
    }
    if (payload.phone && !/^[0-9+\-\s]{7,15}$/.test(payload.phone)) {
      errors.phone = "Enter a valid phone number.";
    }
    if (!["Tractor", "Harvester", "Rotavator", "Seed Drill", "Sprayer", "Other"].includes(payload.equipment)) {
      errors.equipment = "Select a valid machinery type.";
    }
    if (!["Hourly Rental", "Daily Rental", "Lease"].includes(payload.rentalType)) {
      errors.rentalType = "Select a valid rental type.";
    }
    if (payload.requestDate && Number.isNaN(Date.parse(payload.requestDate))) {
      errors.requestDate = "Enter a valid required date.";
    }
    if (payload.requestDate && !Number.isNaN(Date.parse(payload.requestDate)) &&
        new Date(payload.requestDate + "T00:00:00") < new Date(new Date().toDateString())) {
      errors.requestDate = "Required date cannot be in the past.";
    }
    if (Object.keys(errors).length) {
      return res.status(400).json({ ok: false, message: "Please correct the booking details.", errors });
    }

    const ownerId = cleanText(req.body?.ownerId);
    let owner = null;
    if (ownerId) {
      if (!validObjectId(ownerId)) {
        return res.status(400).json({ ok: false, message: "Invalid machinery owner selection." });
      }
      owner = await Owner.findOne({ _id: ownerId, isActive: true }).lean();
      if (!owner) return res.status(404).json({ ok: false, message: "This machinery owner is not available." });
      if (owner.equipment !== payload.equipment) {
        return res.status(400).json({ ok: false, message: "The selected owner's machinery does not match this booking." });
      }
      if (!(owner.availableFor || []).includes(requiredAvailability(payload.rentalType))) {
        return res.status(400).json({ ok: false, message: "This owner is not available for the selected rental type." });
      }
    }

    const token = owner ? crypto.randomBytes(32).toString("hex") : null;
    const expiresAt = owner ? new Date(Date.now() + 72 * 60 * 60 * 1000) : null;

    const saved = await MachineryRequest.create({
      ...payload,
      assignedOwner: owner ? owner._id : null,
      assignedAt: null,
      dispatchStatus: owner ? "pending_owner_approval" : "unassigned",
      status: owner ? "pending_owner_approval" : "pending",
      ownerApprovalStatus: owner ? "pending" : "not_required",
      ownerApprovalTokenHash: token ? hashToken(token) : "",
      ownerApprovalExpiresAt: expiresAt
    });

    let agreement = null;
    if (owner) {
      agreement = await MachineryAgreement.create({
        agreementNumber: makeAgreementNumber(),
        machineryRequest: saved._id,
        farmer: {
          name: payload.farmerName,
          phone: payload.phone,
          village: payload.location
        },
        owner: {
          ownerId: owner._id,
          name: owner.name,
          phone: owner.phone,
          village: owner.village
        },
        machinery: {
          equipment: payload.equipment,
          model: owner.model || ""
        },
        rentalTerms: { rentalType: payload.rentalType },
        status: "awaiting_owner_approval"
      });
    }

    const ownerApprovalLink = owner
      ? `/api/requests/owner-decision/${saved._id}?token=${encodeURIComponent(token)}`
      : null;

    return res.status(201).json({
      ok: true,
      requestId: saved._id,
      assigned: Boolean(owner),
      owner: owner ? {
        id: owner._id, name: owner.name, equipment: owner.equipment,
        model: owner.model, village: owner.village, phone: owner.phone,
        ratePerHour: owner.ratePerHour
      } : null,
      agreementId: agreement?._id || null,
      agreement: agreement ? {
        _id: agreement._id,
        agreementNumber: agreement.agreementNumber,
        status: agreement.status
      } : null,
      ownerApprovalLink,
      message: owner
        ? `Booking submitted to ${owner.name}. Agreement ID ${agreement.agreementNumber} has been created and is pending owner approval.`
        : "Your machinery request was saved. Select a machinery owner from the Machinery Owners list to submit a booking and generate an Agreement ID."
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        ok: false,
        message: "Please check the submitted booking details.",
        errors: Object.fromEntries(Object.entries(error.errors).map(([key, value]) => [key, value.message]))
      });
    }
    next(error);
  }
});

// Owner-only, expiring approval link. The farmer must share this link with the selected owner.
router.get("/owner-decision/:requestId", async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const token = cleanText(req.query.token);
    if (!validObjectId(requestId) || !token) {
      return res.status(400).send(approvalPage("Invalid approval link", "This booking approval link is invalid."));
    }
    const request = await MachineryRequest.findById(requestId);
    if (!request || !request.ownerApprovalTokenHash ||
        request.ownerApprovalTokenHash !== hashToken(token) ||
        !request.ownerApprovalExpiresAt || request.ownerApprovalExpiresAt < new Date()) {
      return res.status(410).send(approvalPage("Approval link expired", "Ask the farmer to create a new booking request."));
    }
    if (request.ownerApprovalStatus !== "pending") {
      return res.send(approvalPage("Booking already processed", `This booking has already been ${request.ownerApprovalStatus}.`));
    }
    const owner = await Owner.findById(request.assignedOwner).lean();
    const form = `<form method="post" action="/api/requests/owner-decision/${escapeHtml(request._id)}">
      <input type="hidden" name="token" value="${escapeHtml(token)}">
      <p><b>Farmer:</b> ${escapeHtml(request.farmerName)}<br><b>Machinery:</b> ${escapeHtml(request.equipment)}<br>
      <b>Rental type:</b> ${escapeHtml(request.rentalType)}<br><b>Required date:</b> ${escapeHtml(new Date(request.requestDate).toLocaleDateString())}<br>
      <b>Farmer location:</b> ${escapeHtml(request.location)}</p>
      <button name="decision" value="approved" style="padding:12px 18px;background:#24633f;color:white;border:0;border-radius:8px;margin-right:8px">Approve Booking</button>
      <button name="decision" value="rejected" style="padding:12px 18px;background:#f3e7e4;color:#8c3026;border:0;border-radius:8px">Reject Booking</button>
      </form>`;
    return res.send(approvalPage("Machinery booking approval", `Hello ${owner?.name || "Machinery Owner"}, please review this booking and choose approve or reject.`, form));
  } catch (error) { next(error); }
});

router.post("/owner-decision/:requestId", async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const token = cleanText(req.body?.token);
    const decision = cleanText(req.body?.decision);
    if (!validObjectId(requestId) || !token || !["approved", "rejected"].includes(decision)) {
      return res.status(400).send(approvalPage("Invalid response", "The booking decision could not be processed."));
    }
    const request = await MachineryRequest.findById(requestId);
    if (!request || !request.ownerApprovalTokenHash ||
        request.ownerApprovalTokenHash !== hashToken(token) ||
        !request.ownerApprovalExpiresAt || request.ownerApprovalExpiresAt < new Date()) {
      return res.status(410).send(approvalPage("Approval link expired", "This approval link is no longer valid."));
    }
    if (request.ownerApprovalStatus !== "pending") {
      return res.send(approvalPage("Already processed", `This booking has already been ${request.ownerApprovalStatus}.`));
    }

    const agreement = await MachineryAgreement.findOne({ machineryRequest: request._id });
    request.ownerApprovalStatus = decision;
    request.ownerApprovalTokenHash = "";
    request.ownerApprovalExpiresAt = null;
    request.status = decision === "approved" ? "assigned" : "rejected";
    request.dispatchStatus = decision === "approved" ? "assigned" : "rejected";
    request.assignedAt = decision === "approved" ? new Date() : null;
    await request.save();

    if (agreement) {
      agreement.status = decision === "approved" ? "awaiting_meeting" : "rejected";
      await agreement.save();
    }
    return res.send(approvalPage(
      decision === "approved" ? "Booking approved" : "Booking rejected",
      decision === "approved"
        ? `You approved this FarmConnect booking. Agreement ID: ${agreement?.agreementNumber || "created"}. The farmer can now continue the agreement process.`
        : "You rejected this FarmConnect booking. The agreement will not proceed to signing."
    ));
  } catch (error) { next(error); }
});

module.exports = router;
