const Activity = require('../models/activityModel');
const ActivityLog = require('../models/activityLogModel');
const db = require('../config/db');

const getActivities = async (req, res) => {
    try {
        const activities = await Activity.getActivitiesByUserId(req.user.id);
        res.json(activities);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const createActivity = async (req, res) => {
    const { name, description, frequency_type, target_per_period, category, area, weight, tracking_type, time } = req.body;

    if (!name || !frequency_type) {
        return res.status(400).json({ message: 'Name and frequency type are required' });
    }

    try {
        const activity = await Activity.createActivity(
            req.user.id,
            name,
            description,
            frequency_type,
            target_per_period || 1,
            category,
            area,
            weight,
            tracking_type,
            time
        );
        res.status(201).json(activity);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const logActivity = async (req, res) => {
    const { id } = req.params; // activity id
    const { log_date, value, note } = req.body;

    try {
        const activity = await Activity.getActivityById(id);
        if (!activity) {
            return res.status(404).json({ message: 'Activity not found' });
        }
        if (activity.user_id !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const log = await ActivityLog.logActivity(id, log_date || new Date(), value || 1, note);

        // AUTO-CREATE HABIT CHECK
        try {
            const countResult = await db.query('SELECT COUNT(*) FROM activity_logs WHERE activity_id = $1', [id]);
            const count = parseInt(countResult.rows[0].count);

            if (count >= 30) {
                // Check if already linked to a habit to avoid duplicates
                const linkedResult = await db.query('SELECT * FROM habit_activities WHERE activity_id = $1', [id]);

                if (linkedResult.rows.length === 0) {
                    const Habit = require('../models/habitModel');
                    const newHabit = await Habit.createHabit(
                        req.user.id,
                        activity.name,
                        activity.description || 'Generado automáticamente por constancia.',
                        activity.frequency_type,
                        activity.target_per_period,
                        activity.category, // inherits 'good', 'bad', 'neutral'
                        activity.area,
                        activity.weight,
                        activity.tracking_type,
                        [parseInt(id)]
                    );
                    console.log(`Auto-created habit: ${newHabit.name} (Count: ${count})`);
                }
            }
        } catch (autoError) {
            console.error('Error in auto-habit creation:', autoError);
            // Do not fail the request if auto-creation fails, just log it
        }

        res.status(201).json(log);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getTodayLogs = async (req, res) => {
    try {
        const logs = await ActivityLog.getTodayLogsByUserId(req.user.id);
        res.json(logs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteActivity = async (req, res) => {
    const { id } = req.params;
    try {
        const activity = await Activity.getActivityById(id);
        if (!activity) return res.status(404).json({ message: 'Activity not found' });
        if (activity.user_id !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

        await Activity.deleteActivity(id);
        res.json({ message: 'Activity removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getActivities,
    createActivity,
    logActivity,
    getTodayLogs,
    deleteActivity
};
