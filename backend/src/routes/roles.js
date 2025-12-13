import { Router } from 'express';
import admin from 'firebase-admin';
import { verifyFirebaseIdToken, requireRole } from '../middleware/auth.js';
const router=Router(); const db=()=>admin.firestore();
router.post('/request-dept-admin', verifyFirebaseIdToken, async (req,res,next)=>{
  try{ const reason=String(req.body?.reason||'').trim(); if(!reason) return res.status(400).json({error:'reason is required'});
    const ref=await db().collection('role_requests').add({ requesterUid:req.user.uid, requesterEmail:req.user.email||null, reason, type:'dept_admin', status:'pending', createdAt: admin.firestore.FieldValue.serverTimestamp() });
    res.json({ok:true, id:ref.id});
  }catch(e){ next(e); }
});
router.get('/requests/pending', verifyFirebaseIdToken, requireRole('sys_admin'), async (_req,res,next)=>{
  try{ const snap=await db().collection('role_requests').where('status','==','pending').get(); const items=snap.docs.map(d=>({id:d.id,...d.data()})); res.json({ok:true, items}); }catch(e){ next(e); }
});
router.post('/requests/:id/approve', verifyFirebaseIdToken, requireRole('sys_admin'), async (req,res,next)=>{
  try{ const id=req.params.id; const ref=db().collection('role_requests').doc(id); const doc=await ref.get(); if(!doc.exists) return res.status(404).json({error:'Request not found'});
    const r=doc.data(); if(r.type!=='dept_admin') return res.status(400).json({error:'Unsupported request type'});
    await admin.auth().setCustomUserClaims(r.requesterUid,{role:'dept_admin'}); await admin.auth().revokeRefreshTokens(r.requesterUid);
    await ref.update({status:'approved', approvedBy:req.user.uid, approvedAt: admin.firestore.FieldValue.serverTimestamp()}); res.json({ok:true});
  }catch(e){ next(e); }
});
router.post('/requests/:id/reject', verifyFirebaseIdToken, requireRole('sys_admin'), async (req,res,next)=>{
  try{ const id=req.params.id; const ref=db().collection('role_requests').doc(id); const doc=await ref.get(); if(!doc.exists) return res.status(404).json({error:'Request not found'});
    await ref.update({status:'rejected', rejectionReason:String(req.body?.reason||'No reason provided'), reviewedBy:req.user.uid, reviewedAt: admin.firestore.FieldValue.serverTimestamp()}); res.json({ok:true});
  }catch(e){ next(e); }
});
export default router;
