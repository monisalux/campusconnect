import { Router } from 'express';
import admin from 'firebase-admin';
import { verifyFirebaseIdToken, requireRole, requireEmailDomain } from '../middleware/auth.js';
const router=Router(); const db=()=>admin.firestore();
router.post('/register', verifyFirebaseIdToken, requireEmailDomain(), async (req,res,next)=>{
  try{ const clubName=String(req.body.clubName||'').trim(); if(!clubName) return res.status(400).json({error:'clubName is required'});
    const ref=await db().collection('club_registrations').add({ requesterUid:req.user.uid, requesterEmail:req.user.email||null, clubName, description:String(req.body.description||''), createdAt: admin.firestore.FieldValue.serverTimestamp(), status:'pending' });
    res.json({ok:true, id:ref.id});
  }catch(e){ next(e); }
});
router.get('/approved', verifyFirebaseIdToken, async (_req,res,next)=>{
  try{ const snap=await db().collection('clubs').get(); const items=snap.docs.map(d=>({id:d.id,...d.data()})); res.json({ok:true, items}); }catch(e){ next(e); }
});
router.get('/pending', verifyFirebaseIdToken, requireRole('dept_admin','sys_admin'), async (_req,res,next)=>{
  try{ const snap=await db().collection('club_registrations').where('status','==','pending').get(); const items=snap.docs.map(d=>({id:d.id,...d.data()})); res.json({ok:true, items}); }catch(e){ next(e); }
});
router.post('/approve/:id', verifyFirebaseIdToken, requireRole('dept_admin','sys_admin'), async (req,res,next)=>{
  try{ const id=req.params.id; const ref=db().collection('club_registrations').doc(id); const doc=await ref.get(); if(!doc.exists) return res.status(404).json({error:'Request not found'});
    const r=doc.data();
    await admin.auth().setCustomUserClaims(r.requesterUid,{role:'club_leader'}); await admin.auth().revokeRefreshTokens(r.requesterUid);
    await ref.update({ status:'approved', approvedBy:req.user.uid, approvedAt: admin.firestore.FieldValue.serverTimestamp() });
    const clubsRef=db().collection('clubs'); const existing=await clubsRef.where('name','==', r.clubName).limit(1).get();
    if(existing.empty){ await clubsRef.add({ name:r.clubName, leaderUid:r.requesterUid, members:[r.requesterUid], createdAt: admin.firestore.FieldValue.serverTimestamp() }); }
    res.json({ok:true});
  }catch(e){ next(e); }
});
router.post('/reject/:id', verifyFirebaseIdToken, requireRole('dept_admin','sys_admin'), async (req,res,next)=>{
  try{ const id=req.params.id; const ref=db().collection('club_registrations').doc(id); const doc=await ref.get(); if(!doc.exists) return res.status(404).json({error:'Request not found'});
    await ref.update({ status:'rejected', rejectionReason:String(req.body?.reason||'No reason provided'), reviewedBy:req.user.uid, reviewedAt: admin.firestore.FieldValue.serverTimestamp() }); res.json({ok:true});
  }catch(e){ next(e); }
});
router.post('/:id/join', verifyFirebaseIdToken, async (req,res,next)=>{
  try{ const id=req.params.id; const cref=db().collection('clubs').doc(id); const d=await cref.get(); if(!d.exists) return res.status(404).json({error:'Club not found'});
    const members=Array.isArray(d.data().members)?d.data().members:[]; if(!members.includes(req.user.uid)) members.push(req.user.uid); await cref.update({members}); res.json({ok:true,id});
  }catch(e){ next(e); }
});
router.post('/create', verifyFirebaseIdToken, requireRole('dept_admin','sys_admin'), async (req,res,next)=>{
  try{ const name=String(req.body?.name||'').trim(); if(!name) return res.status(400).json({error:'name is required'});
    const leaderUid=String(req.body?.leaderUid||'').trim(); const members=leaderUid?[leaderUid]:[];
    await db().collection('clubs').add({ name, leaderUid: leaderUid||null, members, createdAt: admin.firestore.FieldValue.serverTimestamp() }); res.json({ok:true});
  }catch(e){ next(e); }
});
router.delete('/:id', verifyFirebaseIdToken, requireRole('dept_admin','sys_admin'), async (req,res,next)=>{
  try{ await db().collection('clubs').doc(req.params.id).delete(); res.json({ok:true}); }catch(e){ next(e); }
});
export default router;
