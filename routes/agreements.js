const router = require("express").Router();
const mongoose = require("mongoose");
const crypto = require("crypto");
const multer = require("multer");
const MachineryAgreement = require("../database/models/MachineryAgreement");
const MachineryRequest = require("../database/models/MachineryRequest");
const Owner = require("../database/models/Owner");
const { optionalOwner } = require("../middleware/ownerAuth");
router.use(optionalOwner);

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
const closed = ["approved", "auto_verified", "rejected", "cancelled"];
const clean = v => typeof v === "string" ? v.trim() : "";
const validId = v => mongoose.Types.ObjectId.isValid(v);
const fail = (res, code, message) => res.status(code).json({ ok: false, message });
// Accept either the readable Agreement ID (e.g. FC-MJ4K2-AB12CD) or the internal database ID in every /:id route.
router.param("id", async (req, res, next, value) => {
  try {
    const v = clean(value);
    if (/^[a-f0-9]{24}$/i.test(v)) { req.params.id = v; return next(); }
    const found = await MachineryAgreement.findOne({ agreementNumber: v.toUpperCase() }).select("_id");
    if (!found) return fail(res, 404, "Agreement not found. Check the Agreement ID and try again.");
    req.params.id = String(found._id);
    next();
  } catch (e) { next(e); }
});
const hash = value => crypto.createHash("sha256").update(String(value)).digest("hex");
async function authorizeParty(agreement, req, allowedParty) {
  const ownerId = agreement.owner?.ownerId ? String(agreement.owner.ownerId) : "";
  if (req.owner) return ownerId && ownerId === String(req.owner._id) ? "owner" : null;
  // Farmer access continues through the unguessable Agreement ID; owner actions require owner sign-in.
  if (allowedParty === "owner") return null;
  if (allowedParty === "farmer") return "farmer";
  return "farmer";
}

function publicDoc(a) {
  const obj = a.toObject ? a.toObject() : { ...a };
  obj.signedDocuments = (obj.signedDocuments || []).map(d => {
    const copy = { ...d };
    delete copy.fileData;
    return copy;
  });
  return obj;
}

function validFile(buffer, mime) {
  if (mime === "application/pdf") return buffer.subarray(0, 5).toString() === "%PDF-";
  if (mime === "image/jpeg") return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mime === "image/png") return buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  return false;
}

function autoVerifyIfComplete(a) {
  const hasFarmerDoc = (a.signedDocuments || []).some(d => d.uploadedBy === "farmer");
  const hasOwnerDoc = (a.signedDocuments || []).some(d => d.uploadedBy === "owner");
  const findings = [];
  if (!hasFarmerDoc) findings.push("Farmer signed document is missing.");
  if (!hasOwnerDoc) findings.push("Machinery-owner signed document is missing.");
  if (!a.farmer?.name || !a.farmer?.phone || !a.owner?.name || !a.owner?.phone) findings.push("Party details are incomplete.");
  if (!a.machinery?.equipment) findings.push("Machinery details are missing.");
  if (!a.meeting?.completedAt) findings.push("Face-to-face meeting is not marked completed.");
  if (!a.rentalTerms?.startDate || a.rentalTerms?.agreedRate == null || a.rentalTerms?.totalAmount == null) findings.push("Rental terms are incomplete.");
  if (!a.farmerVerification?.confirmed) findings.push("Farmer confirmation is pending.");
  if (!a.ownerVerification?.confirmed) findings.push("Owner confirmation is pending.");
  a.appChecks = { status: findings.length ? "flagged" : "passed", checkedAt: new Date(), findings };
  if (!findings.length) {
    a.status = "auto_verified";
    a.adminReview = { status: "not_required", reviewedAt: null, note: "Automatic completeness verification; no manual FarmConnect review performed." };
    if (!a.certificate?.certificateNumber) {
      a.certificate = { certificateNumber: "FC-AUTO-" + Date.now().toString(36).toUpperCase(), fileUrl: `/api/agreements/${a._id}/certificate`, issuedAt: new Date() };
    }
  } else {
    a.status = hasFarmerDoc && hasOwnerDoc ? "correction_required" : "awaiting_party_verification";
  }
  return findings;
}

router.post("/from-request/:requestId", async (req, res, next) => {
  try {
    const { requestId } = req.params;
    if (!validId(requestId)) return fail(res, 400, "Invalid machinery request ID.");
    const request = await MachineryRequest.findById(requestId).lean();
    if (!request) return fail(res, 404, "Machinery request not found.");
    if (!request.assignedOwner) return fail(res, 409, "This request has no assigned machinery owner yet.");
    const owner = await Owner.findById(request.assignedOwner).lean();
    if (!owner || !owner.isActive) return fail(res, 409, "The assigned machinery owner is not active.");
    let agreement = await MachineryAgreement.findOne({ machineryRequest: request._id });
    if (!agreement) {
      agreement = await MachineryAgreement.create({
        agreementNumber: "FC-" + Date.now().toString(36).toUpperCase(),
        machineryRequest: request._id,
        farmer: { name: request.farmerName, phone: request.phone, village: request.location },
        owner: { ownerId: owner._id, name: owner.name, phone: owner.phone, village: owner.village },
        machinery: { equipment: request.equipment, model: owner.model || "" },
        rentalTerms: { rentalType: request.rentalType },
        status: "awaiting_meeting"
      });
    }
    res.status(201).json({ ok: true, agreement: publicDoc(agreement), message: "Agreement record is ready. Use the Agreement ID to view the booking; owner actions require owner sign-in." });
  } catch (e) { next(e); }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return fail(res, 400, "Invalid agreement ID.");
    const a = await MachineryAgreement.findById(req.params.id);
    if (!a) return fail(res, 404, "Agreement not found.");
    if (!await authorizeParty(a, req)) return fail(res, 401, "Open this agreement using its Agreement ID. Owner actions require owner sign-in.");
    res.json({ ok: true, agreement: publicDoc(a) });
  } catch (e) { next(e); }
});

router.patch("/:id/meeting", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return fail(res, 400, "Invalid agreement ID.");
    const a = await MachineryAgreement.findById(req.params.id);
    if (!a) return fail(res, 404, "Agreement not found.");
    if (closed.includes(a.status)) return fail(res, 409, "This agreement is closed.");
    const linkedRequest = await MachineryRequest.findById(a.machineryRequest).select("ownerDecision status");
    if (!linkedRequest || linkedRequest.ownerDecision !== "accepted") return fail(res, 409, "The machinery owner must accept this booking before meeting details can be added.");
    if (!await authorizeParty(a, req)) return fail(res, 401, "Owner sign-in is required for owner actions; farmers can use the Agreement ID.");
    const scheduledAt = req.body?.scheduledAt;
    const location = clean(req.body?.location);
    const completedAt = req.body?.completedAt;
    if (!scheduledAt || Number.isNaN(Date.parse(scheduledAt)) || !location) return fail(res, 400, "Valid meeting date/time and location are required.");
    if (completedAt && Number.isNaN(Date.parse(completedAt))) return fail(res, 400, "Invalid meeting completion date.");
    a.meeting = { scheduledAt: new Date(scheduledAt), location, completedAt: completedAt ? new Date(completedAt) : null };
    a.status = completedAt ? "awaiting_signed_document" : "awaiting_meeting";
    await a.save();
    res.json({ ok: true, agreement: publicDoc(a), message: "Meeting details saved." });
  } catch (e) { next(e); }
});

router.patch("/:id/terms", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return fail(res, 400, "Invalid agreement ID.");
    const a = await MachineryAgreement.findById(req.params.id);
    if (!a) return fail(res, 404, "Agreement not found.");
    if (!await authorizeParty(a, req)) return fail(res, 401, "Owner sign-in is required for owner actions; farmers can use the Agreement ID.");
    if (!a.meeting?.completedAt) return fail(res, 409, "Mark the face-to-face meeting completed first.");
    const { rentalType, startDate, endDate, agreedRate, totalAmount, paymentTerms, additionalConditions } = req.body || {};
    if (!["Hourly Rental", "Daily Rental", "Lease"].includes(rentalType)) return fail(res, 400, "Select a valid rental type.");
    if (!startDate || Number.isNaN(Date.parse(startDate))) return fail(res, 400, "A valid rental start date is required.");
    if (endDate && (Number.isNaN(Date.parse(endDate)) || new Date(endDate) < new Date(startDate))) return fail(res, 400, "Rental end date is invalid or before the start date.");
    const rate = Number(agreedRate), amount = Number(totalAmount);
    if (!Number.isFinite(rate) || rate < 0 || !Number.isFinite(amount) || amount < 0) return fail(res, 400, "Enter valid non-negative rate and total amount.");
    a.rentalTerms = { rentalType, startDate: new Date(startDate), endDate: endDate ? new Date(endDate) : null, agreedRate: rate, totalAmount: amount, paymentTerms: clean(paymentTerms), additionalConditions: clean(additionalConditions) };
    a.status = "awaiting_signed_document";
    await a.save();
    res.json({ ok: true, agreement: publicDoc(a), message: "Final rental terms saved." });
  } catch (e) { next(e); }
});

router.get("/:id/print", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return fail(res, 400, "Invalid agreement ID.");
    const a = await MachineryAgreement.findById(req.params.id);
    if (!a) return fail(res, 404, "Agreement not found.");
    if (!await authorizeParty(a, req)) return fail(res, 401, "Owner sign-in is required for owner actions; farmers can use the Agreement ID.");
    const esc = v => String(v ?? "—").replace(/[&<>\"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    const date = v => v ? new Date(v).toLocaleString("en-IN") : "—";
    res.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'");
    res.type("html").send(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(a.agreementNumber)}</title><style>body{font:15px Arial;max-width:850px;margin:35px auto;padding:0 18px;line-height:1.5;color:#111}h1,h2{text-align:center}.row{display:grid;grid-template-columns:1fr 1fr;gap:25px}.line{border-bottom:1px solid #222;height:55px;margin-top:35px}.print-actions{position:sticky;top:0;background:#fff;padding:10px 0;border-bottom:1px solid #ddd}.print-actions button{font:16px Arial;padding:8px 14px;cursor:pointer}@media(max-width:600px){.row{grid-template-columns:1fr}}@media print{.print-actions{display:none}body{margin:15mm;padding:0}}</style></head><body><div class="print-actions"><button type="button" id="printAgreementButton">Print / Save as PDF</button> <span>Or press Ctrl+P (Windows) / Cmd+P (Mac).</span></div><h1>FARMCONNECT MACHINERY RENTAL AGREEMENT</h1><p><b>Agreement No:</b> ${esc(a.agreementNumber)}</p><p>This document records the terms mutually agreed during a face-to-face meeting. Both parties should review every detail before signing.</p><h2>Parties</h2><div class="row"><div><b>Farmer / Renter</b><p>Name: ${esc(a.farmer.name)}</p><p>Phone: ${esc(a.farmer.phone)}</p><p>Village: ${esc(a.farmer.village)}</p></div><div><b>Machinery Owner</b><p>Name: ${esc(a.owner.name)}</p><p>Phone: ${esc(a.owner.phone)}</p><p>Village: ${esc(a.owner.village)}</p></div></div><h2>Machinery and Meeting</h2><p>Equipment: ${esc(a.machinery.equipment)} | Model: ${esc(a.machinery.model)}</p><p>Meeting: ${esc(date(a.meeting.scheduledAt))} at ${esc(a.meeting.location)}</p><h2>Rental Terms</h2><p>Type: ${esc(a.rentalTerms.rentalType)}</p><p>Start: ${esc(date(a.rentalTerms.startDate))} | End: ${esc(date(a.rentalTerms.endDate))}</p><p>Agreed rate: ₹${esc(a.rentalTerms.agreedRate)} | Total: ₹${esc(a.rentalTerms.totalAmount)}</p><p>Payment terms: ${esc(a.rentalTerms.paymentTerms)}</p><p>Additional conditions: ${esc(a.rentalTerms.additionalConditions)}</p><h2>Condition and Responsibilities</h2><p>Machinery condition at handover: __________________________________________</p><p>Fuel, transport, operator and maintenance responsibilities: _______________________</p><p>Both parties should record any other agreed conditions above before signing.</p><div class="row"><div><div class="line"></div>Farmer signature and date</div><div><div class="line"></div>Owner signature and date</div></div><p>Each party should retain a copy of the signed agreement. This template is a record of agreed terms and is not a substitute for independent legal advice.</p><script>document.addEventListener("DOMContentLoaded",function(){var button=document.getElementById("printAgreementButton");if(button){button.addEventListener("click",function(){try{window.focus();window.print();}catch(error){alert("Printing could not start. Please press Ctrl+P or use your browser menu and choose Print.");}});}});</script></body></html>`);
  } catch (e) { next(e); }
});

router.get("/:id/agreement.pdf", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return fail(res, 400, "Invalid agreement ID.");
    const a = await MachineryAgreement.findById(req.params.id);
    if (!a) return fail(res, 404, "Agreement not found.");
    if (!await authorizeParty(a, req)) return fail(res, 401, "Owner sign-in is required for owner actions; farmers can use the Agreement ID.");
    const PDFDocument = require("pdfkit");
    const tpl = require("../database/data/agreementTemplate");
    const safeName = String(a.agreementNumber || a._id).replace(/[^A-Za-z0-9_-]/g, "_");
    const dt = v => v ? new Date(v).toLocaleString("en-IN") : "—";
    const d = v => v ? new Date(v).toLocaleDateString("en-IN") : "—";
    res.status(200);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}-Machinery-Rental-Agreement.pdf"`);
    const pdf = new PDFDocument({ size: "A4", margin: 50, info: { Title: tpl.title, Author: "FarmConnect" } });
    pdf.pipe(res);
    const left = 50, width = 495;
    pdf.font("Helvetica-Bold").fontSize(18).fillColor("#245b32").text(tpl.title, left, 50, { align: "center", width });
    pdf.moveDown(0.6).font("Helvetica").fontSize(10).fillColor("#111").text(`Agreement No: ${a.agreementNumber || a._id}`, { align: "center", width });
    pdf.moveDown(0.8).fontSize(10).text(tpl.declaration, { align: "justify", width });
    const head = t => { pdf.moveDown(0.9).font("Helvetica-Bold").fontSize(12).fillColor("#245b32").text(t, left, undefined, { width }); pdf.moveTo(left, pdf.y + 1).lineTo(left + width, pdf.y + 1).strokeColor("#b9c9bd").stroke(); pdf.moveDown(0.4).fillColor("#111"); };
    const line = (k, v) => { pdf.font("Helvetica-Bold").fontSize(10.5).text(k + ": ", left, undefined, { continued: true, width }).font("Helvetica").text(String(v ?? "—") || "—"); };
    head("1. Parties and contact details");
    line("Farmer / Renter", `${a.farmer?.name || "—"} | Phone ${a.farmer?.phone || "—"} | Village ${a.farmer?.village || "—"}`);
    line("Machinery Owner", `${a.owner?.name || "—"} | Phone ${a.owner?.phone || "—"} | Village ${a.owner?.village || "—"}`);
    head("2. Machinery and meeting");
    line("Machinery", `${a.machinery?.equipment || "—"} ${a.machinery?.model || ""}`.trim());
    line("Meeting", `${dt(a.meeting?.scheduledAt)} at ${a.meeting?.location || "—"}`);
    line("Meeting completed", dt(a.meeting?.completedAt));
    head("3. Rental duration, rate and payment");
    line("Rental type", a.rentalTerms?.rentalType || "—");
    line("Rental period", `${d(a.rentalTerms?.startDate)} to ${d(a.rentalTerms?.endDate)}`);
    line("Agreed rate", a.rentalTerms?.agreedRate == null ? "—" : `INR ${a.rentalTerms.agreedRate}`);
    line("Total amount", a.rentalTerms?.totalAmount == null ? "—" : `INR ${a.rentalTerms.totalAmount}`);
    line("Payment terms", a.rentalTerms?.paymentTerms || "—");
    line("Additional conditions", a.rentalTerms?.additionalConditions || "—");
    head("4. Condition and responsibilities");
    pdf.font("Helvetica").fontSize(10.5).text("Machinery condition at handover: ______________________________________________", left, undefined, { width });
    pdf.moveDown(0.6).text("Fuel, transport, operator and maintenance responsibilities: ____________________________", left, undefined, { width });
    pdf.moveDown(0.6).text("__________________________________________________________________________", left, undefined, { width });
    if (pdf.y > 640) pdf.addPage();
    const y = Math.max(pdf.y + 55, 690);
    pdf.moveTo(left, y).lineTo(left + 210, y).moveTo(left + 285, y).lineTo(left + 495, y).strokeColor("#222").stroke();
    pdf.font("Helvetica").fontSize(10).fillColor("#111").text("Farmer signature and date", left, y + 5, { width: 210 }).text("Owner signature and date", left + 285, y + 5, { width: 210 });
    pdf.fontSize(8.5).fillColor("#555").text("Each party should keep a copy of the signed agreement. This document records agreed terms and is not a substitute for independent legal advice.", left, y + 45, { width, align: "center" });
    pdf.end();
  } catch (e) { next(e); }
});

router.post("/:id/documents", upload.single("document"), async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return fail(res, 400, "Invalid agreement ID.");
    const a = await MachineryAgreement.findById(req.params.id).select("+signedDocuments.fileData");
    if (!a) return fail(res, 404, "Agreement not found.");
    const party = req.body?.uploadedBy;
    if (!["farmer", "owner"].includes(party)) return fail(res, 400, "Choose farmer or owner as uploader.");
    if ((await authorizeParty(a, req, party)) !== party) return fail(res, 401, "Sign in with the machinery owner account to upload the owner document; farmers can use the Agreement ID.");
    if (!req.file) return fail(res, 400, "Choose a PDF, JPG or PNG file.");
    if (!validFile(req.file.buffer, req.file.mimetype)) return fail(res, 400, "The uploaded file content does not match a supported PDF/JPG/PNG format.");
    if (!a.meeting?.completedAt || !a.rentalTerms?.startDate || a.rentalTerms?.totalAmount == null) return fail(res, 409, "Complete the meeting and rental terms before uploading the signed agreement.");
    if (a.status === "auto_verified") return fail(res, 409, "This agreement is already system-verified. The uploaded signed copies are locked.");
    // Keep only the latest upload from each party so the agreement has one current signed copy per person.
    a.signedDocuments = (a.signedDocuments || []).filter(d => d.uploadedBy !== party);
    a.signedDocuments.push({ uploadedBy: party, fileUrl: `/api/agreements/${a._id}/documents/PLACEHOLDER`, originalName: req.file.originalname.slice(0, 180), mimeType: req.file.mimetype, fileData: req.file.buffer, documentVersion: (a.signedDocuments.length || 0) + 1 });
    const savedDoc = a.signedDocuments[a.signedDocuments.length - 1];
    savedDoc.fileUrl = `/api/agreements/${a._id}/documents/${savedDoc._id}`;
    a[party + "Verification"] = { confirmed: true, confirmedAt: new Date(), note: "Confirmed by submitting this party's signed document." };
    const findings = autoVerifyIfComplete(a);
    await a.save();
    const uploaded = a.signedDocuments.id(savedDoc._id);
    res.status(201).json({ ok: true, agreement: publicDoc(a), uploadedDocument: { uploadedBy: party, originalName: uploaded?.originalName || req.file.originalname, fileUrl: uploaded?.fileUrl }, message: a.status === "auto_verified" ? "Signed document uploaded. Both parties' documents are present and the agreement passed automatic completeness checks. The certificate is ready." : "Signed document uploaded successfully. Upload the other party's signed copy to complete automatic verification." });
  } catch (e) { if (e instanceof multer.MulterError) return fail(res, 400, e.message); next(e); }
});

router.get("/:id/documents/:documentId", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return fail(res, 400, "Invalid agreement ID.");
    const a = await MachineryAgreement.findById(req.params.id).select("+signedDocuments.fileData");
    if (!a) return fail(res, 404, "Agreement not found.");
    if (!await authorizeParty(a, req)) return fail(res, 401, "Owner sign-in is required for owner actions; farmers can use the Agreement ID.");
    const d = a.signedDocuments.id(req.params.documentId);
    if (!d || !d.fileData || !d.fileData.length) return fail(res, 404, "Document file not found. Please upload it again.");
    res.set("Content-Type", d.mimeType);
    res.set("Content-Disposition", `${req.query.download ? "attachment" : "inline"}; filename="${String(d.originalName || "signed-agreement").replace(/[\"\r\n]/g, "_")}"`);
    res.send(d.fileData);
  } catch (e) { next(e); }
});

router.post("/:id/verify/:party", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return fail(res, 400, "Invalid agreement ID.");
    const party = req.params.party;
    if (!["farmer", "owner"].includes(party)) return fail(res, 400, "Invalid party.");
    const a = await MachineryAgreement.findById(req.params.id);
    if (!a) return fail(res, 404, "Agreement not found.");
    if ((await authorizeParty(a, req, party)) !== party) return fail(res, 401, "Sign in as the machinery owner to confirm the owner party.");
    if (!(a.signedDocuments || []).some(d => d.uploadedBy === party)) return fail(res, 409, `Upload the ${party} signed document first.`);
    a[party + "Verification"] = { confirmed: true, confirmedAt: new Date(), note: clean(req.body?.note) || "Confirmed by the signing party." };
    autoVerifyIfComplete(a);
    await a.save();
    res.json({ ok: true, agreement: publicDoc(a), message: a.status === "auto_verified" ? "Both parties are confirmed. Automatic verification is complete and the certificate is ready." : `${party} confirmation recorded.` });
  } catch (e) { next(e); }
});

router.post("/:id/app-check", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return fail(res, 400, "Invalid agreement ID.");
    const a = await MachineryAgreement.findById(req.params.id);
    if (!a) return fail(res, 404, "Agreement not found.");
    if (!await authorizeParty(a, req)) return fail(res, 401, "Owner sign-in is required for owner actions; farmers can use the Agreement ID.");
    const findings = autoVerifyIfComplete(a);
    await a.save();
    res.json({ ok: true, agreement: publicDoc(a), appChecks: a.appChecks, status: a.status, message: a.status === "auto_verified" ? "Automatic verification completed. The certificate is ready to download." : "Automatic checks are not complete yet: " + findings.join(" ") });
  } catch (e) { next(e); }
});

router.get("/:id/certificate", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return fail(res, 400, "Invalid agreement ID.");
    const a = await MachineryAgreement.findById(req.params.id);
    if (!a) return fail(res, 404, "Agreement not found.");
    if (!await authorizeParty(a, req)) return fail(res, 401, "Open this agreement using its Agreement ID. Owner actions require owner sign-in.");
    if (a.status !== "auto_verified" || a.appChecks?.status !== "passed" || !a.certificate?.certificateNumber) {
      return fail(res, 409, "The certificate becomes available after both signed copies are uploaded and automatic completeness checks pass.");
    }

    const PDFDocument = require("pdfkit");
    const safeName = String(a.agreementNumber || a._id).replace(/[^A-Za-z0-9_-]/g, "_");
    res.status(200);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}-FarmConnect-Verified-Certificate.pdf"`);
    const pdf = new PDFDocument({ size: "A4", margin: 52, info: { Title: "FarmConnect Verified Machinery Rental Certificate", Author: "FarmConnect" } });
    pdf.pipe(res);
    const left = 52, right = 543;
    pdf.lineWidth(4).strokeColor("#315b36").rect(28, 28, 539, 786).stroke();
    pdf.lineWidth(1).rect(37, 37, 521, 768).stroke();
    pdf.fillColor("#245b32").font("Helvetica-Bold").fontSize(24).text("FARMCONNECT", left, 70, { align: "center", width: right-left });
    pdf.fillColor("#17251a").fontSize(17).text("MACHINERY RENTAL AGREEMENT", left, 112, { align: "center", width: right-left });
    pdf.fontSize(13).fillColor("#315b36").text("FARMCONNECT SYSTEM-VERIFIED CERTIFICATE", left, 143, { align: "center", width: right-left });
    pdf.moveTo(left, 173).lineTo(right, 173).strokeColor("#315b36").stroke();
    pdf.fillColor("#111111").font("Helvetica").fontSize(11).text(`Certificate Number: ${a.certificate.certificateNumber}`, left, 193);
    pdf.text(`Agreement Number: ${a.agreementNumber || a._id}`, left, 213);
    pdf.text(`Verified Date: ${new Date(a.certificate.issuedAt || Date.now()).toLocaleString("en-IN")}`, left, 233);
    pdf.font("Helvetica-Bold").fontSize(12).text("VERIFICATION STATEMENT", left, 275);
    pdf.font("Helvetica").fontSize(10.5).text("The system records that both farmer and machinery-owner signed-document uploads and confirmations are present and that the agreement passed FarmConnect application completeness checks. This is an automated record only; no manual FarmConnect review or independent signature-authenticity check has been performed.", left, 296, { width: right-left, align: "justify", lineGap: 4 });
    let y = 382;
    const row = (label, value) => {
      pdf.font("Helvetica-Bold").fontSize(10.5).fillColor("#222222").text(label, left, y, { width: 150 });
      pdf.font("Helvetica").text(String(value ?? "—"), left+155, y, { width: right-left-155 });
      y += 25;
    };
    pdf.font("Helvetica-Bold").fontSize(12).text("AGREEMENT DETAILS", left, y); y += 25;
    row("Farmer / Renter", `${a.farmer.name} | ${a.farmer.phone}`);
    row("Machinery Owner", `${a.owner.name} | ${a.owner.phone}`);
    row("Machinery", `${a.machinery.equipment} ${a.machinery.model || ""}`.trim());
    row("Rental Type", a.rentalTerms.rentalType || "—");
    row("Rental Period", `${a.rentalTerms.startDate ? new Date(a.rentalTerms.startDate).toLocaleDateString("en-IN") : "—"} to ${a.rentalTerms.endDate ? new Date(a.rentalTerms.endDate).toLocaleDateString("en-IN") : "—"}`);
    row("Agreed Rate", `INR ${a.rentalTerms.agreedRate ?? "—"}`);
    row("Total Amount", `INR ${a.rentalTerms.totalAmount ?? "—"}`);
    row("Payment Terms", a.rentalTerms.paymentTerms || "—");
    if (a.rentalTerms.additionalConditions) {
      pdf.font("Helvetica-Bold").fontSize(10.5).text("Additional Conditions", left, y); y += 16;
      pdf.font("Helvetica").fontSize(10).text(a.rentalTerms.additionalConditions, left, y, { width: right-left });
    }
    pdf.fontSize(9).fillColor("#555555").text("This automatically generated certificate records document submission and application completeness checks only. It is not a manual FarmConnect endorsement and does not independently establish the legal authenticity of handwritten signatures. Keep the original paper agreement signed by both parties.", left, 730, { width: right-left, align: "center" });
    pdf.end();
  } catch (e) { next(e); }
});

module.exports = router;
