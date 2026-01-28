const express = require('express');
const router = express.Router();
const { getHabits, createHabit, updateHabit, deleteHabit } = require('../controllers/habitController');
const { logHabit, getHabitLogs } = require('../controllers/habitLogController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
    .get(getHabits)
    .post(createHabit);

router.route('/:id')
    .put(updateHabit)
    .delete(deleteHabit);

router.route('/:id/logs')
    .post(logHabit)
    .get(getHabitLogs);

module.exports = router;
