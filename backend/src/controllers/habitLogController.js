const HabitLog = require('../models/habitLogModel');
const Habit = require('../models/habitModel');

const ActivityLog = require('../models/activityLogModel');

const logHabit = async (req, res) => {
    const { id } = req.params; // habit id
    const { log_date, value } = req.body;

    try {
        const habit = await Habit.getHabitById(id);
        if (!habit) {
            return res.status(404).json({ message: 'Habit not found' });
        }
        if (habit.user_id !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        // Pyramid Architecture Logic:
        // If habit has linked activities, log them instead of the habit directly.
        if (habit.activities && habit.activities.length > 0) {
            const date = log_date || new Date();
            const val = value || 1;

            const promises = habit.activities.map(activity => {
                return ActivityLog.logActivity(activity.id, date, val, `Logged via Habit: ${habit.name}`);
            });

            await Promise.all(promises);

            // We return a success message, but structure it like a log object if needed by frontend
            return res.status(201).json({
                message: 'Activities logged successfully',
                habit_id: id,
                log_date: date,
                value: val
            });
        }

        // Legacy Fallback: Log to habit_logs
        const log = await HabitLog.logHabit(id, log_date || new Date(), value || 1);
        res.status(201).json(log);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getHabitLogs = async (req, res) => {
    const { id } = req.params;
    const { from, to } = req.query;

    try {
        const habit = await Habit.getHabitById(id);
        if (!habit) {
            return res.status(404).json({ message: 'Habit not found' });
        }
        if (habit.user_id !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const logs = await HabitLog.getLogsByHabitId(id, from, to);
        res.json(logs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    logHabit,
    getHabitLogs,
};
