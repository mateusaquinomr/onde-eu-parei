const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getStudyDays, registerManualCheck } = require('../controllers/performanceController');

router.use(protect);

router.get('/days', getStudyDays);
router.post('/days/manual', registerManualCheck);

module.exports = router;
