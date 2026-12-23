/**
 * @file server.js
 * @description Main Express API entry point: configures CORS, JSON parsers, media/Range streaming, MongoDB connection middleware, API routes, SPA fallback, and process safety handlers.
 */
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import os from 'os';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { connectDB } from './src/config/db.js';
import Media from './src/models/Media.js';

import { notFound, errorHandler } from './src/middleware/error.js';

import authRoutes from './src/routes/authRoutes.js';
import segmentRoutes from './src/routes/segmentRoutes.js';
import subSegmentRoutes from './src/routes/subSegmentRoutes.js';
import partnerRoutes from './src/routes/partnerRoutes.js';
import productRoutes from './src/routes/productRoutes.js';
import inquiryRoutes from './src/routes/inquiryRoutes.js';
import brochureRoutes from './src/routes/brochureRoutes.js';
import uploadRoutes from './src/routes/uploadRoutes.js';
import siteContentRoutes from './src/routes/siteContentRoutes.js';
import newsRoutes from './src/routes/newsRoutes.js';
import subscriberRoutes from './src/routes/subscriberRoutes.js';
import crmRoutes from './src/routes/crmRoutes.js';

const __dirname = path.dirname(
  fileURLToPath(import.meta.url)
);

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();

const app = express();

/* CORS - Allow development, production domains and vercel preview domains */
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((u) => u.trim())
  : ['*'];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

/* Body parsers */
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

/* Development logging */
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

/* Uploaded files - support local directory and MongoDB Atlas Media streaming on both /uploads and /api/uploads */
const uploadsDir = path.join(__dirname, 'uploads');
const staticMediaOpts = {
  maxAge: '30d',
  acceptRanges: true,
  setHeaders: (res) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  },
};
app.use('/uploads', express.static(uploadsDir, staticMediaOpts));
app.use('/api/uploads', express.static(uploadsDir, staticMediaOpts));

const serveUploadedMedia = async (req, res, next) => {
  try {
    const filename = path.basename(String(req.params.filename || ''));
    if (!filename || filename === '.' || filename === '..') {
      return res.status(400).json({ message: 'Invalid filename' });
    }

    // Enable cross-origin resource sharing so browser canvas and admin previews can load media
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');

    // 1. Check local disk first (res.sendFile automatically handles HTTP Range / 206 video streaming)
    const localPath = path.join(uploadsDir, filename);
    if (fs.existsSync(localPath)) {
      res.set('Cache-Control', 'public, max-age=2592000');
      return res.sendFile(localPath);
    }

    // 2. Fetch directly from MongoDB Atlas Media collection (with HTTP Range support for fast video playback)
    await connectDB();
    const media = await Media.findOne({ filename });
    if (media && media.data) {
      // Cache to local disk folder for ultra-fast subsequent Range streaming
      try {
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        fs.writeFileSync(localPath, media.data);
      } catch (_) {}

      const contentType = media.contentType || 'application/octet-stream';
      const totalSize = media.data.length;
      const range = req.headers.range;

      res.set('Accept-Ranges', 'bytes');
      res.set('Content-Type', contentType);
      res.set('Cache-Control', 'public, max-age=31536000, immutable');

      if (range) {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;
        if (!isNaN(start) && !isNaN(end) && start <= end && end < totalSize) {
          const chunk = media.data.subarray(start, end + 1);
          res.status(206);
          res.set('Content-Range', `bytes ${start}-${end}/${totalSize}`);
          res.set('Content-Length', String(chunk.length));
          return res.send(chunk);
        }
      }

      res.set('Content-Length', String(totalSize));
      return res.send(media.data);
    }

    return res.status(404).json({ message: 'File not found' });
  } catch (err) {
    next(err);
  }
};

app.get('/uploads/:filename', serveUploadedMedia);
app.get('/api/uploads/:filename', serveUploadedMedia);


const clientDistCandidates = [
  path.resolve(__dirname, '../client/dist'),
  path.resolve(__dirname, 'client/dist'),
  path.resolve(__dirname, 'dist'),
];
const clientDistPath = clientDistCandidates.find((p) => fs.existsSync(p));

if (clientDistPath) {
  app.use(express.static(clientDistPath));
}

/* Root & Health checks (available without requiring database connection) */
app.get('/', (req, res) => {
  if (clientDistPath) {
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  }
  res.json({
    status: 'ok',
    message: 'NMC API server is live',
    time: new Date().toISOString(),
  });
});

app.get('/api', (req, res) => {
  res.json({
    status: 'ok',
    message: 'NMC API server is live',
    time: new Date().toISOString(),
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'nmc-api',
    time: new Date().toISOString(),
  });
});

// Database diagnostic endpoint. It intentionally exposes only safe connection
// metadata and collection counts, never the MongoDB URI or credentials.
app.get('/api/health/db', async (req, res) => {
  try {
    await connectDB();
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    const names = collections.map((c) => c.name);
    const counts = {};
    for (const name of names) {
      counts[name] = await db.collection(name).estimatedDocumentCount();
    }

    res.json({
      status: 'ok',
      database: mongoose.connection.name,
      host: mongoose.connection.host,
      readyState: mongoose.connection.readyState,
      collections: counts,
      time: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'MongoDB connection failed.',
      error: error.message,
      time: new Date().toISOString(),
    });
  }
});

/*
 * Connect MongoDB before API requests & disable stale caching on dynamic JSON APIs.
 */
app.use('/api', async (req, res, next) => {
  if (!req.path.startsWith('/uploads')) {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
  }
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('MongoDB connection error in API route:', error.message);
    res.status(500).json({
      message: 'Database connection failed. Please ensure MONGO_URI is set correctly in environment variables.',
      error: error.message,
    });
  }
});

/* API routes */
app.use('/api/auth', authRoutes);
app.use('/api/segments', segmentRoutes);
app.use('/api/subsegments', subSegmentRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/brochures', brochureRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/site-content', siteContentRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/subscribers', subscriberRoutes);
app.use('/api/crm', crmRoutes);

/* Catch-all for React Router SPA routes on unified server */
if (clientDistPath) {
  app.get('*', (req, res, next) => {
    if (req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

/* Errors */
app.use(notFound);
app.use(errorHandler);

/*
 * Server listener (only starts HTTP server when run standalone, e.g. node server.js)
 */
const PORT = process.env.PORT || 5000;
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('server.js') || process.argv[1].endsWith('server'));

/* Process-level safety logs so unexpected transient errors are visible */
process.on('unhandledRejection', (reason) => {
  console.error('[Unhandled Rejection]:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception]:', err);
});

if (isDirectRun && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
}

export default app;


