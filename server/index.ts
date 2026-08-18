import express from 'express';
import { config } from './config.js';
import { applicationStore } from './db.js';

const app = express(); app.use(express.json());
app.get('/api/health', (_req,res)=>res.json({ok:true}));
app.get('/api/applications', (_req,res)=>res.json(applicationStore.list()));
app.get('/api/applications/:key', (req,res)=>{const item=applicationStore.byKey(req.params.key); item?res.json(item):res.status(404).json({error:'Not found'});});
app.listen(config.port,()=>console.log(`Jobnova API listening on http://localhost:${config.port}`));
