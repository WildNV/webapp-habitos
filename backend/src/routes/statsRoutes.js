const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const { protect } = require('../middleware/authMiddleware');

router.get('/overview', protect, statsController.getOverview);
router.get('/priority', protect, statsController.getHabitsPriority);
router.get('/history', protect, statsController.getHistory);
router.get('/score-history', protect, statsController.getScoreHistory);

module.exports = router;
