const mongoose = require('mongoose');

const trackSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      default: 'campus_guest',
      trim: true,
      lowercase: true
    },
    songTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    artist: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    month: {
      type: String,
      required: true,
      enum: ['September', 'October', 'November', 'December']
    },
    energyLevel: {
      type: Number,
      required: true,
      min: 1,
      max: 10
    },
    moodTag: {
      type: String,
      required: true,
      enum: ['Hype', 'Focus', 'Nostalgia', 'Stress', 'Ambient']
    },
    activity: {
      type: String,
      required: true,
      enum: ['Walking to Class', 'Late-Night Cramming', 'Gym & Commute', 'Coffee Shop Reset']
    },
    sonicPersona: {
      title: { type: String, required: true },
      badge: { type: String, required: true },
      description: { type: String, required: true }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Track', trackSchema);