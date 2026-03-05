const express = require('express');
const { runScan, getScans } = require('../controllers/scanController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, runScan);
router.get('/', protect, getScans);

module.exports = router;
