const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    botName: { type: String, default: 'ChatBot', maxlength: 20 },
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    loginCount: { type: Number, default: 0 },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
