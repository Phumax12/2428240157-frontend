const Kategori = require('../models/categoriesModel');
const Business = require('../models/businessModel');
const nextSequence = require('../utils/nextSequence');

exports.create = async (req, res) => {
  try {
    const kodeKategori = await nextSequence('categoryCode', Kategori, 'kodeKategori', 'KAT-');
    const kategori = await Kategori.create({ kodeKategori, namaKategori: req.body.namaKategori });
    res.status(201).json(kategori);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getAll = async (req, res) => {
  res.json(await Kategori.find());
};

exports.update = async (req, res) => {
  try {
    const kategori = await Kategori.findByIdAndUpdate(req.params.id, {
      namaKategori: req.body.namaKategori,
    }, {
      new: true,
      runValidators: true,
    });
    if (!kategori) return res.status(404).json({ message: 'Kategori tidak ditemukan' });
    res.json(kategori);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const kategori = await Kategori.findById(req.params.id);
    if (!kategori) return res.status(404).json({ message: 'Kategori tidak ditemukan' });

    const isUsed = await Business.exists({ categoriesId: kategori._id });
    if (isUsed) {
      return res.status(409).json({ message: 'Kategori masih digunakan oleh satu atau lebih usaha' });
    }

    await kategori.deleteOne();
    res.json({ message: 'Kategori berhasil dihapus' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};