const db = require('../config/db');

const getOverview = async (req, res) => {
    try {
        const userId = req.user.id;

        // Total active habits
        const habitsResult = await db.query(
            'SELECT COUNT(*) FROM habits WHERE user_id = $1 AND active = true',
            [userId]
        );
        const totalActiveHabits = parseInt(habitsResult.rows[0].count);

        // Pending goals
        const goalsResult = await db.query(
            'SELECT COUNT(*) FROM goals WHERE user_id = $1 AND (deadline IS NULL OR deadline >= CURRENT_DATE) AND status != \'completed\'',
            [userId]
        );
        const pendingGoals = parseInt(goalsResult.rows[0].count);

        // Calculate overall completion rate (last 30 days)
        const logsResult = await db.query(
            `SELECT COUNT(*) FROM habit_logs 
       JOIN habits ON habit_logs.habit_id = habits.id 
       WHERE habits.user_id = $1 AND completed_at >= NOW() - INTERVAL '30 days'`,
            [userId]
        );
        const totalLogs = parseInt(logsResult.rows[0].count);

        // Simplified completion rate
        const completionRate = totalActiveHabits > 0
            ? Math.round((totalLogs / (totalActiveHabits * 30)) * 100)
            : 0;

        // Calculate Daily Score (Sum of weights of habits completed today)
        const todayScoreResult = await db.query(
            `SELECT SUM(h.weight) as score
             FROM habit_logs hl
             JOIN habits h ON hl.habit_id = h.id
             WHERE h.user_id = $1 AND hl.completed_at >= CURRENT_DATE`,
            [userId]
        );
        const dailyScore = parseInt(todayScoreResult.rows[0].score || 0);

        res.json({
            totalActiveHabits,
            pendingGoals,
            completionRate: Math.min(completionRate, 100),
            dailyScore
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getHabitsPriority = async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch habits with their logs for the last 7 days
        const habits = await db.query(
            `SELECT h.id, h.name, h.frequency_type, h.target_per_period, h.category, h.weight,
       (SELECT COUNT(*) FROM habit_logs hl WHERE hl.habit_id = h.id AND hl.completed_at >= NOW() - INTERVAL '7 days') as logs_last_7_days
       FROM habits h
       WHERE h.user_id = $1 AND h.active = true`,
            [userId]
        );

        const habitsWithPriority = habits.rows.map(habit => {
            const logs = parseInt(habit.logs_last_7_days);
            let target = habit.target_per_period;

            if (habit.frequency_type === 'daily') {
                target = target * 7;
            }

            const completionRate = target > 0 ? (logs / target) * 100 : 0;

            // Logic for recommendations
            let recommendation = '';
            let priority = 'low';

            if (habit.category === 'good') {
                if (completionRate < 50) {
                    priority = 'high';
                    recommendation = 'Reinforce this habit!';
                } else if (completionRate < 80) {
                    priority = 'medium';
                    recommendation = 'Keep it up!';
                } else {
                    recommendation = 'Excellent work!';
                }
            } else if (habit.category === 'bad') {
                if (completionRate > 20) {
                    priority = 'high';
                    recommendation = 'Reduce this habit!';
                } else {
                    recommendation = 'Good control!';
                }
            } else {
                if (completionRate < 50) priority = 'medium';
            }

            return {
                ...habit,
                completion_rate_7_days: Math.round(completionRate),
                priority,
                recommendation
            };
        });

        // Sort by priority (high first)
        habitsWithPriority.sort((a, b) => {
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });

        res.json(habitsWithPriority);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const { startDate, endDate } = req.query;

        let query = `
      SELECT hl.completed_at::date as date, COUNT(*) as count
      FROM habit_logs hl
      JOIN habits h ON hl.habit_id = h.id
      WHERE h.user_id = $1
    `;
        const params = [userId];

        if (startDate) {
            query += ` AND hl.completed_at >= $${params.length + 1}`;
            params.push(startDate);
        }
        if (endDate) {
            query += ` AND hl.completed_at <= $${params.length + 1}`;
            params.push(endDate);
        }

        query += ` GROUP BY hl.completed_at::date ORDER BY date ASC`;

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getScoreHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const { range = 30 } = req.query; // Default to 30 days

        const result = await db.query(
            `SELECT 
                DATE(hl.completed_at) as date, 
                SUM(h.weight) as score
             FROM habit_logs hl
             JOIN habits h ON hl.habit_id = h.id
             WHERE h.user_id = $1 
               AND hl.completed_at >= CURRENT_DATE - INTERVAL '${range} days'
             GROUP BY DATE(hl.completed_at)
             ORDER BY date ASC`,
            [userId]
        );

        // Fill in missing dates with 0 score
        const history = [];
        const today = new Date();
        for (let i = range - 1; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];

            const found = result.rows.find(r => {
                // Handle different date formats returned by PG driver
                const rowDate = new Date(r.date).toISOString().split('T')[0];
                return rowDate === dateStr;
            });

            history.push({
                date: dateStr,
                score: found ? parseInt(found.score) : 0
            });
        }

        res.json(history);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getOverview,
    getHabitsPriority,
    getHistory,
    getScoreHistory
};
