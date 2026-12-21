require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const logger = require('./middlewares/logger');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const categoriesRoutes = require('./routes/categoriesRoutes'); 
const businessRoutes = require('./routes/businessRoutes');
const authRoutes = require('./routes/authRoutes');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET belum diisi di .env');
  process.exit(1);
}
const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware global ----------
app.use(logger);
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));
app.use(express.json());

// ---------- Route dasar ----------
app.get('/', (req, res) => {
  res.send('Server Express.js berjalan!');
});

// ---------- Route per modul ----------
app.use('/business', businessRoutes);
app.use('/categories', categoriesRoutes); 
app.use('/auth', authRoutes);

// Vercel sends /api/* requests to the backend; keep matching API aliases.
app.use('/api/business', businessRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/auth', authRoutes);

// ---------- Handler 404 dan error handler (paling bawah) ----------
app.use(notFoundHandler);
app.use(errorHandler);


// app.listen(PORT, () => {
//   console.log(`Server berjalan di http://localhost:${PORT}`);
// });

// app.get("/", (req, res) => {
//   res.json({
//     nama: "M. Mario Al Zaky",
//     nim: "2428240157",
//     topik: 33,
//     endpoints: [
//       "GET /businesses",
//       "GET /businesses/:id",
//       "GET /businesses?kategori=kerajinan&kota=Bandung",
//       "GET /businesses?page=1&limit=10&sortBy=namaUsaha&sortOrder=asc",
//       "GET /businesses?projection=namaUsaha,pemilik,kota",
//       "GET /kategori",
//       "POST /kategri (butuh x-api-key)",
//       "POST /businesses (butuh x-api-key)",
//       "PUT /businesses/:id (butuh x-api-key)",
//       "DELETE /businesses/:id (butuh x-api-key)",
//     ],
//   });
// });

// async function startServer() {
//   const mongoUri = process.env.MONGODB_URI || process.env.DB_URI;
//   if (!mongoUri) {
//     throw new Error("MONGODB_URI belum diatur; server memerlukan koneksi MongoDB");
//   }

//   await mongoose.connect(mongoUri);
//   console.log("Terhubung ke MongoDB");
//   app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
// }

// if (require.main === module) {
//   startServer().catch((err) => {
//     console.error(`Gagal menjalankan server: ${err.message}`);
//     process.exitCode = 1;
//   });
// }

// module.exports = app;

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri || /<[^>]+>/.test(mongoUri)) {
  console.error('MONGODB_URI belum valid. Di .env, ganti teks placeholder di antara < > dengan username dan password Database User MongoDB Atlas yang sebenarnya.');
  process.exit(1);
}

mongoose.connect(mongoUri)
  .then(() => {
    console.log('Terhubung ke MongoDB');
    app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
  })
  .catch((err) => {
    if (err.code === 8000 || /authentication failed|bad auth/i.test(err.message)) {
      console.error('Autentikasi MongoDB gagal. Periksa username/password pada Database User di MongoDB Atlas (bukan akun login Atlas), lalu pastikan password di-URL-encode jika mengandung karakter khusus.');
    } else {
      console.error('Gagal terhubung ke MongoDB:', err.message);
    }
    process.exit(1);
  });