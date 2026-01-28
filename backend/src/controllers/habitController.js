const Habit = require('../models/habitModel');

const getHabits = async (req, res) => {
    try {
        const habits = await Habit.getHabitsByUserId(req.user.id);
        res.json(habits);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const createHabit = async (req, res) => {
    const { name, description, frequency_type, target_per_period, category, area, weight, tracking_type } = req.body;

    if (!name || !frequency_type) {
        return res.status(400).json({ message: 'Name and frequency type are required' });
    }

    try {
        const habit = await Habit.createHabit(
            req.user.id,
            name,
            description,
            frequency_type,
            target_per_period || 1,
            category,
            area,
            weight,
            tracking_type
        );
        res.status(201).json(habit);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateHabit = async (req, res) => {
    const { id } = req.params;
    const { name, description, frequency_type, target_per_period, active, category, area, weight, tracking_type } = req.body;

    try {
        const habit = await Habit.getHabitById(id);

        if (!habit) {
            return res.status(404).json({ message: 'Habit not found' });
        }

        if (habit.user_id !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const updatedHabit = await Habit.updateHabit(
            id,
            name,
            description,
            frequency_type,
            target_per_period,
            active,
            category,
            area,
            weight,
            tracking_type
        );
        res.json(updatedHabit);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteHabit = async (req, res) => {
    const { id } = req.params;

    try {
        const habit = await Habit.getHabitById(id);

        if (!habit) {
            return res.status(404).json({ message: 'Habit not found' });
        }

        if (habit.user_id !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await Habit.deleteHabit(id);
        res.json({ message: 'Habit removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getHabits,
    createHabit,
    updateHabit,
    deleteHabit,
};
