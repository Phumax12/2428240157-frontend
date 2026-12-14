const express = require('express');
const router = express.Router();
const c = require('../controllers/businessController');
const { requireAuth, requireAdmin } = require('../middlewares/requireAuth');

router.get('/', c.getAll);
router.get('/:id', c.getById);
router.post('/', requireAuth, c.create);
router.put('/:id', requireAuth, c.update);
router.delete('/:id', requireAuth, requireAdmin, c.remove);

module.exports = router;