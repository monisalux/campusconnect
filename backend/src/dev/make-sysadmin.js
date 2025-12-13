import 'dotenv/config'; import admin from 'firebase-admin';
if(!admin.apps.length){ admin.initializeApp({ credential: admin.credential.cert({ projectId:process.env.FIREBASE_PROJECT_ID, clientEmail:process.env.FIREBASE_CLIENT_EMAIL, privateKey:process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,'\n') }) }); }
const uid=process.argv[2]; if(!uid){ console.log('Usage: npm run make:sysadmin -- <uid>'); process.exit(1); }
const run=async()=>{ await admin.auth().setCustomUserClaims(uid,{role:'sys_admin'}); await admin.auth().revokeRefreshTokens(uid); console.log(`Granted sys_admin to ${uid}`)};
run().catch(e=>{ console.error(e); process.exit(1); });
