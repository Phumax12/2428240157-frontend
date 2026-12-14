require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../models/userModel');

async function createAdmin() {
  const nama = process.env.ADMIN_NAME || 'Administrator';
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!process.env.MONGODB_URI || !email || !password) {
    throw new Error('Atur MONGODB_URI, ADMIN_EMAIL, dan ADMIN_PASSWORD di .env');
  }
  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD harus minimal 12 karakter');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const passwordHash = await bcrypt.hash(password, 12);
  await User.findOneAndUpdate(
    { email },
    { $set: { nama, email, passwordHash, role: 'admin' } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  console.log(`Akun admin siap: ${email}`);
}

createAdmin()
  .catch((error) => {
    console.error(`Gagal membuat admin: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });