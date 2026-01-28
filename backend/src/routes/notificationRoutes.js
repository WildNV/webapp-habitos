const express = require('express');
const router = express.Router();
const { getPending, scheduleNotification, updateStatus } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/pending', getPending);
router.post('/schedule', scheduleNotification);
router.put('/:id', updateStatus);

module.exports = router;
