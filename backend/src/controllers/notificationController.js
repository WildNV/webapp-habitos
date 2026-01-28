const Notification = require('../models/notificationModel');

const getPending = async (req, res) => {
    try {
        const notifications = await Notification.getPendingNotifications(req.user.id);
        res.json(notifications);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const scheduleNotification = async (req, res) => {
    const { habit_id, type, message, scheduled_for } = req.body;

    if (!message || !scheduled_for) {
        return res.status(400).json({ message: 'Message and scheduled_for are required' });
    }

    try {
        const notification = await Notification.createNotification(req.user.id, habit_id, type, message, scheduled_for);
        res.status(201).json(notification);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    try {
        const notification = await Notification.updateNotificationStatus(id, status);
        res.json(notification);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getPending,
    scheduleNotification,
    updateStatus,
};
