const Goal = require('../models/goalModel');
const GoalTask = require('../models/goalTaskModel');
const Activity = require('../models/activityModel');

const getGoals = async (req, res) => {
    try {
        const goals = await Goal.getGoalsByUserId(req.user.id);
        res.json(goals);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const createGoal = async (req, res) => {
    const { title, description, deadline } = req.body;

    if (!title) {
        return res.status(400).json({ message: 'Title is required' });
    }

    try {
        const goal = await Goal.createGoal(req.user.id, title, description, deadline);
        res.status(201).json(goal);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateGoal = async (req, res) => {
    const { id } = req.params;
    const { title, description, deadline, status } = req.body;

    try {
        const goal = await Goal.getGoalById(id);

        if (!goal) {
            return res.status(404).json({ message: 'Goal not found' });
        }

        if (goal.user_id !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const updatedGoal = await Goal.updateGoal(id, title, description, deadline, status);
        res.json(updatedGoal);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteGoal = async (req, res) => {
    const { id } = req.params;

    try {
        const goal = await Goal.getGoalById(id);

        if (!goal) {
            return res.status(404).json({ message: 'Goal not found' });
        }

        if (goal.user_id !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await Goal.deleteGoal(id);
        res.json({ message: 'Goal removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const addTask = async (req, res) => {
    const { id } = req.params; // goal id
    const { title } = req.body;

    try {
        const goal = await Goal.getGoalById(id);
        if (!goal) {
            return res.status(404).json({ message: 'Goal not found' });
        }
        if (goal.user_id !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const task = await GoalTask.addTask(id, title);

        // SYNC: Auto-create Activity for this task
        try {
            await Activity.createActivity(
                req.user.id,
                title, // Activity Name = Task Title
                `Goal Task: ${goal.title}`, // Description
                'daily', // Default frequency
                1, // Target
                'neutral', // Category
                'general', // Area
                1, // Weight
                'single', // Tracking Type
                null // Time
            );
        } catch (syncError) {
            console.error('Error auto-creating activity for goal task:', syncError);
            // Don't fail the request, just log it
        }

        res.status(201).json(task);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateTask = async (req, res) => {
    const { taskId } = req.params;
    const { title, status } = req.body;

    try {
        const task = await GoalTask.getTaskById(taskId);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Check ownership via goal
        const goal = await Goal.getGoalById(task.goal_id);
        if (goal.user_id !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const updatedTask = await GoalTask.updateTask(taskId, title, status);
        res.json(updatedTask);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getGoals,
    createGoal,
    updateGoal,
    deleteGoal,
    addTask,
    updateTask,
};
