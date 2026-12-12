const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
require('dotenv').config();

const Inquiry = require('./models/Inquiry');
const CareerApplication = require('./models/CareerApplication');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const ADMIN_ACCESS_KEY = process.env.ADMIN_ACCESS_KEY || 'ElqyraAdmin@2026';

let dbConnected = false;

// In-memory fallback stores when MONGODB_URI is not configured or unreachable
const memoryStore = {
  inquiries: [],
  careers: []
};

app.use(
  helmet({
    contentSecurityPolicy: false
  })
);

app.use(
  cors({
    origin: true,
    credentials: true
  })
);

app.use(compression());
app.use(express.json({ limit: '1mb' }));

// Helpers
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeText(value, maxLength = 2000) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function generateReferenceId(prefix) {
  const randomDigits = crypto.randomInt(1000, 10000);
  return `ELQ-${prefix}-${randomDigits}`;
}

async function createUniqueReferenceId(prefix, Model, memoryArray) {
  for (let attempt = 0; attempt < 15; attempt += 1) {
    const candidate = generateReferenceId(prefix);
    if (dbConnected) {
      const exists = await Model.exists({ referenceId: candidate });
      if (!exists) return candidate;
    } else {
      const exists = memoryArray.some((item) => item.referenceId === candidate);
      if (!exists) return candidate;
    }
  }
  const fallbackSuffix = Date.now().toString().slice(-4);
  return `ELQ-${prefix}-${fallbackSuffix}`;
}

function isDatabaseReady() {
  return dbConnected && mongoose.connection.readyState === 1;
}

// Connect to MongoDB gracefully
async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<username>') || uri.includes('<password>')) {
    console.warn(
      '[ELQYRA Server] MONGODB_URI is not configured yet. Running in resilient in-memory fallback mode.'
    );
    dbConnected = false;
    return;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000
    });
    dbConnected = true;
    console.log('[ELQYRA Server] Connected to MongoDB successfully.');
  } catch (error) {
    dbConnected = false;
    console.warn(
      `[ELQYRA Server] MongoDB connection failed (${error.message}). Falling back to in-memory store.`
    );
  }
}

mongoose.connection.on('disconnected', () => {
  dbConnected = false;
});

mongoose.connection.on('connected', () => {
  dbConnected = true;
});

// Admin Authentication Middleware
function verifyAdminKey(req, res, next) {
  const providedKey = req.headers['x-admin-key'] || '';
  if (!providedKey || typeof providedKey !== 'string') {
    return res.status(401).json({
      success: false,
      message: 'Admin access key is required.'
    });
  }

  const expectedBuffer = Buffer.from(ADMIN_ACCESS_KEY);
  const providedBuffer = Buffer.from(providedKey);

  if (
    expectedBuffer.length !== providedBuffer.length ||
    !crypto.timingSafeEqual(expectedBuffer, providedBuffer)
  ) {
    return res.status(403).json({
      success: false,
      message: 'Invalid admin access key.'
    });
  }

  return next();
}

// Public Routes
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    dbConnected: isDatabaseReady()
  });
});

app.post('/api/inquiries', async (req, res, next) => {
  try {
    const fullName = sanitizeText(req.body.fullName, 120);
    const organization = sanitizeText(req.body.organization, 160);
    const email = sanitizeText(req.body.email, 160).toLowerCase();
    const phone = sanitizeText(req.body.phone, 40);
    const inquiryType =
      sanitizeText(req.body.inquiryType, 140) || 'Software / Web / AI Project';
    const budgetOrBatch = sanitizeText(req.body.budgetOrBatch, 200);
    const requirements = sanitizeText(req.body.requirements, 4000);
    const preferredChannel = sanitizeText(req.body.preferredChannel, 60) || 'Direct Portal';

    if (!fullName || !email || !phone || !requirements) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, phone, and requirements are required.'
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    const referenceId = await createUniqueReferenceId('INQ', Inquiry, memoryStore.inquiries);

    const payload = {
      referenceId,
      fullName,
      organization,
      email,
      phone,
      inquiryType,
      budgetOrBatch,
      requirements,
      preferredChannel,
      status: 'New',
      createdAt: new Date()
    };

    let savedRecord;
    if (isDatabaseReady()) {
      savedRecord = await Inquiry.create(payload);
    } else {
      savedRecord = {
        _id: crypto.randomUUID(),
        ...payload
      };
      memoryStore.inquiries.unshift(savedRecord);
    }

    return res.status(201).json({
      success: true,
      referenceId: savedRecord.referenceId,
      data: savedRecord
    });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/careers', async (req, res, next) => {
  try {
    const fullName = sanitizeText(req.body.fullName, 120);
    const email = sanitizeText(req.body.email, 160).toLowerCase();
    const phone = sanitizeText(req.body.phone, 40);
    const role = sanitizeText(req.body.role, 140);
    const portfolioUrl = sanitizeText(req.body.portfolioUrl, 300);
    const coverNote = sanitizeText(req.body.coverNote, 4000);
    const preferredChannel = sanitizeText(req.body.preferredChannel, 60) || 'Direct Portal';

    if (!fullName || !email || !phone || !role) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, phone, and role are required.'
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    const referenceId = await createUniqueReferenceId(
      'JOB',
      CareerApplication,
      memoryStore.careers
    );

    const payload = {
      referenceId,
      fullName,
      email,
      phone,
      role,
      portfolioUrl,
      coverNote,
      preferredChannel,
      status: 'Received',
      createdAt: new Date()
    };

    let savedRecord;
    if (isDatabaseReady()) {
      savedRecord = await CareerApplication.create(payload);
    } else {
      savedRecord = {
        _id: crypto.randomUUID(),
        ...payload
      };
      memoryStore.careers.unshift(savedRecord);
    }

    return res.status(201).json({
      success: true,
      referenceId: savedRecord.referenceId,
      data: savedRecord
    });
  } catch (error) {
    return next(error);
  }
});

// Protected Admin Routes
app.post('/api/admin/verify', verifyAdminKey, (req, res) => {
  res.json({
    success: true,
    verified: true,
    dbConnected: isDatabaseReady()
  });
});

app.get('/api/admin/dashboard', verifyAdminKey, async (req, res, next) => {
  try {
    let inquiries = [];
    let careers = [];

    if (isDatabaseReady()) {
      [inquiries, careers] = await Promise.all([
        Inquiry.find().sort({ createdAt: -1 }).lean(),
        CareerApplication.find().sort({ createdAt: -1 }).lean()
      ]);
    } else {
      inquiries = [...memoryStore.inquiries];
      careers = [...memoryStore.careers];
    }

    const stats = {
      totalInquiries: inquiries.length,
      newLeads: inquiries.filter((item) => item.status === 'New').length,
      totalApplications: careers.length,
      pendingReview: careers.filter((item) => item.status === 'Received').length
    };

    res.json({
      success: true,
      dbConnected: isDatabaseReady(),
      stats,
      inquiries,
      careers
    });
  } catch (error) {
    next(error);
  }
});

app.get('/api/admin/inquiries', verifyAdminKey, async (req, res, next) => {
  try {
    const inquiries = isDatabaseReady()
      ? await Inquiry.find().sort({ createdAt: -1 }).lean()
      : [...memoryStore.inquiries];

    return res.json({
      success: true,
      count: inquiries.length,
      data: inquiries
    });
  } catch (error) {
    return next(error);
  }
});

app.patch('/api/admin/inquiries/:id', verifyAdminKey, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!Inquiry.INQUIRY_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${Inquiry.INQUIRY_STATUSES.join(', ')}`
      });
    }

    let updated;
    if (isDatabaseReady()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid inquiry ID.' });
      }
      updated = await Inquiry.findByIdAndUpdate(
        id,
        { status },
        { new: true, runValidators: true }
      ).lean();
    } else {
      const target = memoryStore.inquiries.find((item) => item._id === id);
      if (target) {
        target.status = status;
        updated = target;
      }
    }

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }

    return res.json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
});

app.delete('/api/admin/inquiries/:id', verifyAdminKey, async (req, res, next) => {
  try {
    const { id } = req.params;
    let deleted = false;

    if (isDatabaseReady()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid inquiry ID.' });
      }
      const result = await Inquiry.findByIdAndDelete(id);
      deleted = Boolean(result);
    } else {
      const index = memoryStore.inquiries.findIndex((item) => item._id === id);
      if (index !== -1) {
        memoryStore.inquiries.splice(index, 1);
        deleted = true;
      }
    }

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }

    return res.json({ success: true, message: 'Inquiry deleted successfully.' });
  } catch (error) {
    return next(error);
  }
});

app.patch('/api/admin/careers/:id', verifyAdminKey, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!CareerApplication.CAREER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${CareerApplication.CAREER_STATUSES.join(', ')}`
      });
    }

    let updated;
    if (isDatabaseReady()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid application ID.' });
      }
      updated = await CareerApplication.findByIdAndUpdate(
        id,
        { status },
        { new: true, runValidators: true }
      ).lean();
    } else {
      const target = memoryStore.careers.find((item) => item._id === id);
      if (target) {
        target.status = status;
        updated = target;
      }
    }

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    return res.json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
});

app.delete('/api/admin/careers/:id', verifyAdminKey, async (req, res, next) => {
  try {
    const { id } = req.params;
    let deleted = false;

    if (isDatabaseReady()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid application ID.' });
      }
      const result = await CareerApplication.findByIdAndDelete(id);
      deleted = Boolean(result);
    } else {
      const index = memoryStore.careers.findIndex((item) => item._id === id);
      if (index !== -1) {
        memoryStore.careers.splice(index, 1);
        deleted = true;
      }
    }

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    return res.json({ success: true, message: 'Application deleted successfully.' });
  } catch (error) {
    return next(error);
  }
});

// Production static file serving for client/dist
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({
        success: false,
        message: 'API endpoint not found.'
      });
    }
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  app.use('/api', (req, res) => {
    res.status(404).json({
      success: false,
      message: 'API endpoint not found.'
    });
  });
}

// Centralized Error Handler
app.use((err, req, res, next) => {
  console.error('[ELQYRA Server Error]', err);
  const statusCode = err.name === 'ValidationError' ? 400 : err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'An unexpected server error occurred.'
  });
});

async function startServer() {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`[ELQYRA Server] Listening on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, connectDatabase };
