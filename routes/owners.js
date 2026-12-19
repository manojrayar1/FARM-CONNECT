const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const Owner = require("../database/models/Owner");
const MachineryRequest = require("../database/models/MachineryRequest");
const MachineryAgreement = require("../database/models/MachineryAgreement");
const { sign, requireOwner } = require("../middleware/ownerAuth");
const fail=(res,code,message)=>res.status(code).json({ok:false,message});
const safeOwner=o=>({id:o._id,name:o.name,phone:o.phone,equipment:o.equipment,model:o.model,village:o.village});
const authLimit=rateLimit({windowMs:15*60*1000,limit:8,standardHeaders:"draft-7",legacyHeaders:false,message:{ok:false,message:"Too many attempts. Please wait 15 minutes and try again."}});
router.get("/",async(req,res,next)=>{try{const owners=await Owner.find({isActive:true}).select("name equipment model village phone ratePerHour availableFor photoDataUrl").sort({equipment:1,village:1}).lean();res.json({ok:true,owners});}catch(e){next(e);}});
router.post("/",async(req,res,next)=>{try{const {name,equipment,model,village,phone,ratePerHour,availableFor,photoDataUrl}=req.body||{};if(!name||!equipment||!model||!village||!phone||ratePerHour===undefined)return fail(res,400,"Please provide all required owner details.");const p=String(phone).trim();if(!/^\d{10}$/.test(p))return fail(res,400,"Please enter a valid 10-digit phone number.");const rate=Number(ratePerHour);if(!Number.isFinite(rate)||rate<0)return fail(res,400,"Please enter a valid hourly rate.");const photo=photoDataUrl||"";if(photo&&(typeof photo!=="string"||!photo.startsWith("data:image/jpeg;base64,")||photo.length>2*1024*1024))return fail(res,400,"Please upload a valid machinery photo under 2 MB.");const owner=await Owner.create({name:String(name).trim(),equipment:String(equipment).trim(),model:String(model).trim(),village:String(village).trim(),phone:p,ratePerHour:rate,availableFor:Array.isArray(availableFor)?availableFor:["Rent"],photoDataUrl:photo,isActive:true});res.status(201).json({ok:true,message:"Owner registered. Open Owner Dashboard to create your password.",owner:safeOwner(owner)});}catch(e){if(e.code===11000)return fail(res,409,"This phone number is already registered.");next(e);}});
// First-time password setup: one-time for an existing owner record. Public phone-only claiming is suitable for controlled demos only; use OTP/admin verification before public launch.
router.post("/create-password",authLimit,async(req,res,next)=>{try{const phone=String(req.body?.phone||"").trim(),password=String(req.body?.password||"");if(!/^\d{10}$/.test(phone))return fail(res,400,"Enter the registered 10-digit phone number.");if(password.length<8||password.length>72)return fail(res,400,"Password must be 8 to 72 characters.");const owner=await Owner.findOne({phone,isActive:true}).select("+passwordHash");if(!owner)return fail(res,404,"No active owner registration found for this phone number. Register your machinery first.");if(owner.passwordHash)return fail(res,409,"A password already exists. Please use Login.");owner.passwordHash=await bcrypt.hash(password,12);owner.passwordSetAt=new Date();await owner.save();res.status(201).json({ok:true,message:"Password created successfully. You can now log in."});}catch(e){next(e);}});
// ---- Forgot password: phone -> one-time code -> new password --------------------------------
// The 6-digit code is valid for 10 minutes and allows 5 wrong attempts. Delivery: plug an SMS
// provider into sendResetCode(). Until then the code is printed in the SERVER console, and is
// also returned in the API response when NODE_ENV is not "production" (development/demo only).
const hashCode = (phone, code) => crypto.createHash("sha256").update(phone + ":" + code + ":" + (process.env.OWNER_AUTH_SECRET || "")).digest("hex");
async function sendResetCode(owner, code) {
  console.log("[FarmConnect] Password reset code for " + owner.phone + ": " + code + " (valid 10 minutes)");
  // TODO: send by SMS here (e.g. Twilio / Fast2SMS / MSG91).
}
router.post("/forgot-password", authLimit, async (req, res, next) => {
  try {
    const phone = String(req.body?.phone || "").trim();
    if (!/^\d{10}$/.test(phone)) return fail(res, 400, "Enter your registered 10-digit phone number.");
    const generic = "If this number has an owner password, a 6-digit reset code has been sent.";
    const owner = await Owner.findOne({ phone, isActive: true }).select("+passwordHash +resetCodeHash +resetCodeExpiresAt +resetAttempts");
    if (!owner || !owner.passwordHash) return res.json({ ok: true, message: generic });
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    owner.resetCodeHash = hashCode(phone, code);
    owner.resetCodeExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    owner.resetAttempts = 0;
    await owner.save();
    await sendResetCode(owner, code);
    const body = { ok: true, message: generic };
    if (process.env.NODE_ENV !== "production") body.devCode = code;
    res.json(body);
  } catch (e) { next(e); }
});
router.post("/reset-password", authLimit, async (req, res, next) => {
  try {
    const phone = String(req.body?.phone || "").trim(), code = String(req.body?.code || "").trim(), password = String(req.body?.password || "");
    if (!/^\d{10}$/.test(phone)) return fail(res, 400, "Enter your registered 10-digit phone number.");
    if (!/^\d{6}$/.test(code)) return fail(res, 400, "Enter the 6-digit reset code.");
    if (password.length < 8 || password.length > 72) return fail(res, 400, "Password must be 8 to 72 characters.");
    const owner = await Owner.findOne({ phone, isActive: true }).select("+passwordHash +resetCodeHash +resetCodeExpiresAt +resetAttempts");
    const invalid = "The reset code is invalid or has expired. Request a new code.";
    if (!owner || !owner.resetCodeHash || !owner.resetCodeExpiresAt || owner.resetCodeExpiresAt < new Date() || owner.resetAttempts >= 5) return fail(res, 400, invalid);
    const supplied = Buffer.from(hashCode(phone, code)), stored = Buffer.from(owner.resetCodeHash);
    if (supplied.length !== stored.length || !crypto.timingSafeEqual(supplied, stored)) {
      owner.resetAttempts += 1; await owner.save();
      return fail(res, 400, invalid);
    }
    owner.passwordHash = await bcrypt.hash(password, 12);
    owner.passwordSetAt = new Date();
    owner.resetCodeHash = ""; owner.resetCodeExpiresAt = null; owner.resetAttempts = 0;
    await owner.save();
    res.json({ ok: true, message: "Password changed successfully. You can now log in." });
  } catch (e) { next(e); }
});
router.post("/login",authLimit,async(req,res,next)=>{try{const phone=String(req.body?.phone||"").trim(),password=String(req.body?.password||"");if(!/^\d{10}$/.test(phone)||!password)return fail(res,400,"Enter your registered phone number and password.");if(!process.env.OWNER_AUTH_SECRET)return fail(res,503,"Owner login is not configured. Add OWNER_AUTH_SECRET to the backend environment.");const owner=await Owner.findOne({phone,isActive:true}).select("+passwordHash");if(!owner||!owner.passwordHash)return fail(res,401,"No password is set for this owner. Choose Create Password first.");const match=await bcrypt.compare(password,owner.passwordHash);if(!match)return fail(res,401,"Incorrect phone number or password.");const token=sign({sub:String(owner._id),exp:Math.floor(Date.now()/1000)+12*60*60});res.json({ok:true,token,expiresIn:43200,owner:safeOwner(owner)});}catch(e){next(e);}});
router.get("/me",requireOwner,(req,res)=>res.json({ok:true,owner:safeOwner(req.owner)}));
router.get("/me/requests",requireOwner,async(req,res,next)=>{try{const requests=await MachineryRequest.find({assignedOwner:req.owner._id}).sort({createdAt:-1}).lean();const ids=requests.map(r=>r._id);const agreements=await MachineryAgreement.find({machineryRequest:{$in:ids}}).select("agreementNumber machineryRequest status meeting rentalTerms").lean();const byRequest=new Map(agreements.map(a=>[String(a.machineryRequest),a]));res.json({ok:true,requests:requests.map(request=>({request,agreement:byRequest.get(String(request._id))||null}))});}catch(e){next(e);}});
router.post("/me/requests/:requestId/decision",requireOwner,async(req,res,next)=>{try{const decision=req.body?.decision;if(!["accepted","rejected"].includes(decision))return fail(res,400,"Choose accept or reject.");const request=await MachineryRequest.findOne({_id:req.params.requestId,assignedOwner:req.owner._id});if(!request)return fail(res,404,"Booking request not found for this owner.");if(request.ownerDecision!=="pending")return fail(res,409,"You have already responded to this booking request.");request.ownerDecision=decision;request.ownerDecisionAt=new Date();request.status=decision==="accepted"?"owner_approved":"rejected";await request.save();const agreement=await MachineryAgreement.findOne({machineryRequest:request._id});if(!agreement)return fail(res,500,"The booking agreement record is missing.");agreement.status=decision==="accepted"?"awaiting_meeting":"rejected";await agreement.save();res.json({ok:true,request,agreement:{_id:agreement._id,agreementNumber:agreement.agreementNumber,status:agreement.status},message:decision==="accepted"?"Booking accepted. The meeting and agreement process is now available.":"Booking rejected."});}catch(e){next(e);}});
module.exports=router;
