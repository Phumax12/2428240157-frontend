const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  nama: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user', required: true },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);