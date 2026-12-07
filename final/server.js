require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const crypto = require('crypto');

const Track = require('./models/Track');
const User = require('./models/User');
const { SEED_USERS, getSeedTracks, computeSonicPersona } = require('./seed');

const app = express();
const PORT = process.env.PORT || 3000;

let useMongo = false;
let memoryUsers = [];
let memoryTracks = [];

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`
    );
  });
  next();
});

const VALID_MONTHS = ['September', 'October', 'November', 'December'];
const VALID_MOODS = ['Hype', 'Focus', 'Nostalgia', 'Stress', 'Ambient'];
const VALID_ACTIVITIES = ['Walking to Class', 'Late-Night Cramming', 'Gym & Commute', 'Coffee Shop Reset'];

function validateTrackInput(req, res, next) {
  const { songTitle, artist, month, energyLevel, moodTag, activity } = req.body;
  const errors = [];

  if (!songTitle || typeof songTitle !== 'string' || !songTitle.trim()) {
    errors.push('songTitle is required and must be a non-empty string.');
  }
  if (!artist || typeof artist !== 'string' || !artist.trim()) {
    errors.push('artist is required and must be a non-empty string.');
  }
  if (!VALID_MONTHS.includes(month)) {
    errors.push(`month must be one of: ${VALID_MONTHS.join(', ')}.`);
  }
  const parsedEnergy = Number(energyLevel);
  if (!Number.isFinite(parsedEnergy) || parsedEnergy < 1 || parsedEnergy > 10) {
    errors.push('energyLevel must be a number between 1 and 10.');
  }
  if (!VALID_MOODS.includes(moodTag)) {
    errors.push(`moodTag must be one of: ${VALID_MOODS.join(', ')}.`);
  }
  if (!VALID_ACTIVITIES.includes(activity)) {
    errors.push(`activity must be one of: ${VALID_ACTIVITIES.join(', ')}.`);
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  req.validatedTrack = {
    username: (req.body.username || 'campus_guest').toString().trim().toLowerCase(),
    songTitle: songTitle.trim(),
    artist: artist.trim(),
    month,
    energyLevel: parsedEnergy,
    moodTag,
    activity
  };

  next();
}

function buildAnalytics(tracks) {
  const months = ['September', 'October', 'November', 'December'];
  const moods = ['Hype', 'Focus', 'Nostalgia', 'Stress', 'Ambient'];

  const monthlyMoodCounts = {};
  months.forEach((m) => {
    monthlyMoodCounts[m] = { Hype: 0, Focus: 0, Nostalgia: 0, Stress: 0, Ambient: 0 };
  });

  let energySum = 0;
  let focusCount = 0;
  let stressCount = 0;
  let nostalgiaCount = 0;
  let hypeCount = 0;

  tracks.forEach((t) => {
    if (monthlyMoodCounts[t.month] && monthlyMoodCounts[t.month][t.moodTag] !== undefined) {
      monthlyMoodCounts[t.month][t.moodTag] += 1;
    }
    energySum += Number(t.energyLevel) || 0;
    if (t.moodTag === 'Focus') focusCount += 1;
    if (t.moodTag === 'Stress') stressCount += 1;
    if (t.moodTag === 'Nostalgia') nostalgiaCount += 1;
    if (t.moodTag === 'Hype') hypeCount += 1;
  });

  const total = tracks.length || 1;
  const avgEnergy = Number((energySum / total).toFixed(2));


  const scaleDimension = (count) => Number(Math.min(10, ((count / total) * 28)).toFixed(2));

  const radarDimensions = {
    Energy: avgEnergy,
    Focus: scaleDimension(focusCount),
    Stress: scaleDimension(stressCount),
    Nostalgia: scaleDimension(nostalgiaCount),
    Hype: scaleDimension(hypeCount)
  };

  return {
    totalTracks: tracks.length,
    averageEnergy: avgEnergy,
    monthlyMoodCounts,
    radarDimensions
  };
}

// Seed Database on Startup
async function initializeDatabase() {
  const mongoUri = process.env.MONGODB_URI && process.env.MONGODB_URI.trim();

  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri);
      useMongo = true;
      console.log('Connected to MongoDB Atlas.');

      const userCount = await User.countDocuments();
      if (userCount === 0) {
        await User.insertMany(SEED_USERS);
        console.log('Seeded 5 initial users into MongoDB.');
      }

      const trackCount = await Track.countDocuments();
      if (trackCount === 0) {
        await Track.insertMany(getSeedTracks());
        console.log('Seeded 36 Fall 2026 tracks into MongoDB.');
      }
      return;
    } catch (err) {
      console.warn('MongoDB connection failed, falling back to in-memory store:', err.message);
      useMongo = false;
    }
  } else {
    console.log('MONGODB_URI not set — running with in-memory JSON store fallback.');
  }

  // In-memory seeding
  memoryUsers = SEED_USERS.map((u, idx) => ({
    _id: `user_${idx + 1}`,
    ...u
  }));
  memoryTracks = getSeedTracks().map((t, idx) => ({
    _id: `track_${idx + 1}`,
    ...t
  }));
  console.log(`Seeded ${memoryUsers.length} users and ${memoryTracks.length} Fall 2026 tracks into memory.`);
}

// ==========================================
// API ROUTES
// ==========================================

// Health check for Render.com
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    storage: useMongo ? 'mongodb' : 'in-memory',
    timestamp: new Date().toISOString()
  });
});

// POST /api/login - Authenticate user against database
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const normalizedUser = username.trim().toLowerCase();
    let userRecord = null;

    if (useMongo) {
      userRecord = await User.findOne({ username: normalizedUser }).lean();
    } else {
      userRecord = memoryUsers.find((u) => u.username === normalizedUser);
    }

    if (!userRecord || userRecord.password !== password) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const token = crypto.randomBytes(16).toString('hex');
    return res.json({
      message: 'Login successful',
      token,
      user: {
        username: userRecord.username,
        displayName: userRecord.displayName,
        major: userRecord.major
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error during login.' });
  }
});

// GET /api/users/:username/tracks - Independent endpoint for a specific user's data
app.get('/api/users/:username/tracks', async (req, res) => {
  try {
    const targetUser = req.params.username.trim().toLowerCase();
    let userTracks = [];

    if (useMongo) {
      userTracks = await Track.find({ username: targetUser }).sort({ createdAt: -1 }).lean();
    } else {
      userTracks = memoryTracks
        .filter((t) => t.username === targetUser)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const analytics = buildAnalytics(userTracks);
    res.json({
      username: targetUser,
      tracks: userTracks,
      ...analytics
    });
  } catch (err) {
    console.error('User tracks fetch error:', err);
    res.status(500).json({ error: 'Failed to retrieve user tracks.' });
  }
});

// GET /api/tracks - Returns all tracks (optional ?activity= filter) + aggregated analytics
app.get('/api/tracks', async (req, res) => {
  try {
    const { activity } = req.query;
    let allTracks = [];

    if (useMongo) {
      allTracks = await Track.find({}).sort({ createdAt: -1 }).lean();
    } else {
      allTracks = [...memoryTracks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const filteredTracks =
      activity && activity !== 'All Activities'
        ? allTracks.filter((t) => t.activity === activity)
        : allTracks;

    const analytics = buildAnalytics(filteredTracks);

    res.json({
      tracks: filteredTracks,
      allTracksCount: allTracks.length,
      ...analytics
    });
  } catch (err) {
    console.error('GET /api/tracks error:', err);
    res.status(500).json({ error: 'Failed to fetch tracks.' });
  }
});

// POST /api/tracks - Validates input, computes Sonic Persona, saves & returns track + comparison
app.post('/api/tracks', validateTrackInput, async (req, res) => {
  try {
    const trackPayload = req.validatedTrack;
    const sonicPersona = computeSonicPersona(trackPayload);

    let savedTrack;
    let allTracks;

    if (useMongo) {
      savedTrack = await Track.create({
        ...trackPayload,
        sonicPersona
      });
      allTracks = await Track.find({}).lean();
    } else {
      savedTrack = {
        _id: `track_${Date.now()}`,
        ...trackPayload,
        sonicPersona,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      memoryTracks.unshift(savedTrack);
      allTracks = memoryTracks;
    }

    const analytics = buildAnalytics(allTracks);
    const energyDelta = Number((savedTrack.energyLevel - analytics.averageEnergy).toFixed(1));

    res.status(201).json({
      track: savedTrack,
      sonicPersona,
      comparison: {
        userEnergy: savedTrack.energyLevel,
        classAverageEnergy: analytics.averageEnergy,
        delta: energyDelta,
        summary:
          energyDelta >= 0
            ? `+${energyDelta} above the Fall '26 campus average (${analytics.averageEnergy}/10)`
            : `${energyDelta} below the Fall '26 campus average (${analytics.averageEnergy}/10)`
      }
    });
  } catch (err) {
    console.error('POST /api/tracks error:', err);
    res.status(500).json({ error: 'Failed to save track.' });
  }
});

// Fallback route to serve index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Boot Server
initializeDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Soundtrack of the Semester server running on http://localhost:${PORT}`);
  });
});