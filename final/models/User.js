const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    password: {
      type: String,
      required: true
    },
    displayName: {
      type: String,
      required: true,
      trim: true
    },
    major: {
      type: String,
      default: 'Undeclared'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);