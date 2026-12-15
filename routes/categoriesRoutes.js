const express = require('express');
const router = express.Router();
const c = require('../controllers/categoriesController');
const { requireAuth, requireAdmin } = require('../middlewares/requireAuth');

router.get('/', c.getAll);
router.post('/', requireAuth, requireAdmin, c.create);
router.put('/:id', requireAuth, requireAdmin, c.update);
router.delete('/:id', requireAuth, requireAdmin, c.remove);

module.exports = router;