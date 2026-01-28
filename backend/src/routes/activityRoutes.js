const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);


router.post('/maintenance/migrate-habits', require('../controllers/maintenanceController').migrateHabits);

router.route('/')
    .get(activityController.getActivities)
    .post(activityController.createActivity);

router.route('/:id')
    .delete(activityController.deleteActivity);

router.route('/:id/logs')
    .post(activityController.logActivity);

router.get('/today/logs', activityController.getTodayLogs);

module.exports = router;
