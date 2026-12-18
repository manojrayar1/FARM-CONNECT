const crypto = require("crypto");
const Owner = require("../database/models/Owner");
const secret = () => process.env.OWNER_AUTH_SECRET || "";
function sign(payload) {
  if (!secret()) throw new Error("OWNER_AUTH_SECRET is not configured.");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return body + "." + signature;
}
function verify(token) {
  if (!secret()) throw new Error("OWNER_AUTH_SECRET is not configured.");
  const parts = String(token || "").split("."); if (parts.length !== 2) return null;
  const expected = crypto.createHmac("sha256", secret()).update(parts[0]).digest();
  let supplied; try { supplied = Buffer.from(parts[1], "base64url"); } catch (_) { return null; }
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) return null;
  let payload; try { payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8")); } catch (_) { return null; }
  if (!payload.sub || !payload.exp || payload.exp < Math.floor(Date.now()/1000)) return null;
  return payload;
}
async function attachOwner(req) {
  const m = String(req.get("authorization") || "").match(/^Bearer\s+(.+)$/i); if (!m) return false;
  const payload = verify(m[1]); if (!payload) return false;
  const owner = await Owner.findOne({ _id: payload.sub, isActive: true }); if (!owner) return false;
  req.owner = owner; return true;
}
async function requireOwner(req,res,next){try{if(!(await attachOwner(req)))return res.status(401).json({ok:false,message:"Please sign in as a machinery owner."});next();}catch(e){next(e);}}
async function optionalOwner(req,res,next){try{await attachOwner(req);next();}catch(e){next(e);}}
module.exports={sign,verify,requireOwner,optionalOwner};
