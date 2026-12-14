const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { errorHttp } = require('../middlewares/errorHandler');

function publicUser(user) {
  return { id: user._id, nama: user.nama, email: user.email, role: user.role };
}

function issueToken(user) {
  return jwt.sign(
    { sub: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
}

exports.register = async (req, res) => {
  const nama = typeof req.body.nama === 'string' ? req.body.nama.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (nama.length < 2 || nama.length > 100) throw errorHttp(400, 'Nama harus terdiri dari 2–100 karakter');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw errorHttp(400, 'Email tidak valid');
  if (password.length < 8) throw errorHttp(400, 'Kata sandi minimal 8 karakter');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ nama, email, passwordHash, role: 'user' });
  res.status(201).json({ user: publicUser(user), token: issueToken(user) });
};

exports.login = async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordMatches = user && await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) throw errorHttp(401, 'Email atau kata sandi salah');
  res.json({ user: publicUser(user), token: issueToken(user) });
};

exports.me = (req, res) => {
  res.json({ user: publicUser(req.user) });
};