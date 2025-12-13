import 'dotenv/config'; import admin from 'firebase-admin';
if(!admin.apps.length){ admin.initializeApp({ credential: admin.credential.cert({ projectId:process.env.FIREBASE_PROJECT_ID, clientEmail:process.env.FIREBASE_CLIENT_EMAIL, privateKey:process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,'\n') }) }); }
const emails=(process.env.SYS_ADMINS_CSV||'').split(',').map(s=>s.trim()).filter(Boolean);
const run=async()=>{ for(const email of emails){ try{ const u=await admin.auth().getUserByEmail(email); await admin.auth().setCustomUserClaims(u.uid,{role:'sys_admin'}); await admin.auth().revokeRefreshTokens(u.uid); console.log('Granted sys_admin to', email);}catch(e){ console.error('Failed for', email, e.message);} } };
run().catch(e=>{ console.error(e); process.exit(1); });
