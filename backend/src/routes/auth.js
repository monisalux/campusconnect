import { Router } from 'express';
import admin from 'firebase-admin';
import Joi from 'joi';
import { verifyFirebaseIdToken, requireRole } from '../middleware/auth.js';
const router=Router();
const assignRoleSchema=Joi.object({ uid:Joi.string().optional(), email:Joi.string().email().optional(), role:Joi.string().valid('student','club_leader','dept_admin','sys_admin').required() }).or('uid','email');
router.post('/assign-role', verifyFirebaseIdToken, requireRole('sys_admin','dept_admin'), async (req,res,next)=>{
  try{
    const {error,value}=assignRoleSchema.validate(req.body); if(error) return res.status(400).json({error:error.message});
    let uid=value.uid; if(!uid && value.email){ const u=await admin.auth().getUserByEmail(value.email); uid=u.uid; }
    const actorRole=req.user.role;
    if(actorRole==='dept_admin' && ['dept_admin','sys_admin'].includes(value.role)) return res.status(403).json({error:'dept_admin cannot grant admin roles'});
    await admin.auth().setCustomUserClaims(uid,{role:value.role}); await admin.auth().revokeRefreshTokens(uid);
    res.json({ok:true, uid, role:value.role});
  }catch(e){ next(e); }
});
router.get('/me', verifyFirebaseIdToken, async (req,res,next)=>{
  try{ const rec=await admin.auth().getUser(req.user.uid); res.json({ token:req.user, user:{ uid:rec.uid, email:rec.email, role:req.user.role||'student' } }); }catch(e){ next(e); }
});
export default router;
