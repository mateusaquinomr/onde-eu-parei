const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getPlanner,
    savePlanner,
    getSessions,
    addMinutes,
    setCompleted,
} = require('../controllers/plannerController');

router.get('/', protect, getPlanner);
router.put('/', protect, savePlanner);
router.get('/sessions', protect, getSessions);
router.post('/sessions/:slotId/:date/minutes', protect, addMinutes);
router.put('/sessions/:slotId/:date/complete', protect, setCompleted);

module.exports = router;
