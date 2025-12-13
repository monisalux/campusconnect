import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import admin from 'firebase-admin';
import authRoutes from './routes/auth.js';
import clubRoutes from './routes/clubs.js';
import roleRoutes from './routes/roles.js';

const app = express();
app.use(cors());
app.use(express.json());

if (!admin.apps.length) {
  admin.initializeApp({ credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  })});
}

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/auth', authRoutes);
app.use('/clubs', clubRoutes);
app.use('/roles', roleRoutes);

app.use((err,_req,res,_next)=>{ console.error(err); res.status(err.status||500).json({error:err.message||'Server error'}) });

const port = process.env.PORT || 4000;
app.listen(port, ()=>console.log(`Backend on http://localhost:${port}`));
