const express = require('express');
const router = express.Router();
const { getGoals, createGoal, updateGoal, deleteGoal, addTask, updateTask } = require('../controllers/goalController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
    .get(getGoals)
    .post(createGoal);

router.route('/:id')
    .put(updateGoal)
    .delete(deleteGoal);

router.route('/:id/tasks')
    .post(addTask);

router.route('/tasks/:taskId')
    .put(updateTask);

module.exports = router;
