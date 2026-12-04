import mongoose from 'mongoose';
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import contentRoutes from './routes/contentRoutes.js';
import learningRoutes from './routes/learningRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || ['http://localhost:5173', 'http://127.0.0.1:5173'],
  })
);
app.use(express.json({ limit: '25mb' }));

app.get('/api/health', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.json({
    ok: ready,
    status: ready ? 'ok' : 'degraded',
    dbState: ready ? 'connected' : 'disconnected',
    service: 'dsa-cinema-api',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', contentRoutes);
app.use('/api', learningRoutes);

app.use((err, req, res, next) => {
  console.error('[DSA Cinema API Error]', err);
  const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
  res.status(status).json({
    error: err.message || 'Internal Server Error',
  });
});

async function start() {
  try {
    await connectDB();
    console.log('Connected to MongoDB:', process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dsa_cinema');
    app.listen(PORT, () => {
      console.log(`DSA Cinema Express API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

start();
