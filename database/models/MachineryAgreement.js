const mongoose = require("mongoose");
const signedDocumentSchema = new mongoose.Schema({
  uploadedBy: { type: String, enum: ["farmer", "owner"], required: true },
  fileUrl: { type: String, required: true },
  originalName: { type: String, default: "" },
  mimeType: { type: String, enum: ["application/pdf", "image/jpeg", "image/png"], required: true },
  fileData: { type: Buffer, required: true, select: false },
  uploadedAt: { type: Date, default: Date.now },
  documentVersion: { type: Number, default: 1, min: 1 }
}, { _id: true });
const verificationSchema = new mongoose.Schema({
  confirmed: { type: Boolean, default: false }, confirmedAt: { type: Date, default: null }, note: { type: String, trim: true, default: "" }
}, { _id: false });
const machineryAgreementSchema = new mongoose.Schema({
  agreementNumber: { type: String, unique: true, sparse: true, trim: true },
  machineryRequest: { type: mongoose.Schema.Types.ObjectId, ref: "MachineryRequest", required: true, unique: true },
  farmer: { name: { type: String, required: true, trim: true }, phone: { type: String, required: true, trim: true }, village: { type: String, trim: true, default: "" } },
  owner: { ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "Owner", default: null }, name: { type: String, required: true, trim: true }, phone: { type: String, required: true, trim: true }, village: { type: String, trim: true, default: "" } },
  machinery: { equipment: { type: String, required: true, trim: true }, model: { type: String, trim: true, default: "" } },
  meeting: { scheduledAt: { type: Date, default: null }, location: { type: String, trim: true, default: "" }, completedAt: { type: Date, default: null } },
  rentalTerms: { rentalType: { type: String, trim: true, default: "" }, startDate: { type: Date, default: null }, endDate: { type: Date, default: null }, agreedRate: { type: Number, min: 0, default: null }, totalAmount: { type: Number, min: 0, default: null }, paymentTerms: { type: String, trim: true, default: "" }, additionalConditions: { type: String, trim: true, default: "" } },
  status: { type: String, enum: ["draft", "awaiting_owner_approval", "awaiting_meeting", "awaiting_signed_document", "awaiting_party_verification", "awaiting_app_review", "correction_required", "auto_verified", "approved", "rejected", "cancelled"], default: "draft", index: true },
  signedDocuments: { type: [signedDocumentSchema], default: [] },
  farmerVerification: { type: verificationSchema, default: () => ({}) }, ownerVerification: { type: verificationSchema, default: () => ({}) },
  appChecks: { status: { type: String, enum: ["pending", "passed", "flagged", "failed"], default: "pending" }, checkedAt: { type: Date, default: null }, findings: { type: [String], default: [] } },
  adminReview: { status: { type: String, enum: ["pending", "approved", "rejected", "not_required"], default: "pending" }, reviewedAt: { type: Date, default: null }, reviewerId: { type: mongoose.Schema.Types.ObjectId, default: null }, note: { type: String, trim: true, default: "" } },
  certificate: { certificateNumber: { type: String, trim: true, default: "" }, fileUrl: { type: String, trim: true, default: "" }, issuedAt: { type: Date, default: null } }
}, { timestamps: true });
module.exports = mongoose.models.MachineryAgreement || mongoose.model("MachineryAgreement", machineryAgreementSchema);
