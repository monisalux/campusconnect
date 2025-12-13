import admin from 'firebase-admin';
export async function verifyFirebaseIdToken(req,res,next){
  try{
    const h=req.headers.authorization||''; const t=h.startsWith('Bearer ')?h.slice(7):null;
    if(!t) return res.status(401).json({error:'Missing bearer token'});
    const dec=await admin.auth().verifyIdToken(t,true); req.user=dec; next();
  }catch{ return res.status(401).json({error:'Invalid or expired token'}) }
}
export function requireRole(...roles){
  return (req,res,next)=>{
    const role=req.user?.role||'student';
    if(!roles.includes(role)) return res.status(403).json({error:`Requires role: ${roles.join(', ')}`});
    next();
  };
}
export function requireEmailDomain(){
  const allowed=(process.env.ALLOWED_EMAIL_DOMAINS||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
  return (req,res,next)=>{
    if(!allowed.length) return next();
    const email=(req.user?.email||'').toLowerCase();
    const ok=allowed.some(dom=>email.endsWith(`@${dom}`));
    if(!ok) return res.status(403).json({error:'Email domain not allowed'});
    next();
  };
}
