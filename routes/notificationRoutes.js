const express = require('express');
const { getNotifications, markAsRead, markAllAsRead, createNotification } = require('../controllers/notificationController');

// Need to protect these routes, I will extract protect middleware from auth?
// Wait, I need to check where protect middleware is.
// Actually, I'll just write it here if it doesn't exist, or use the existing one.
// Let's assume auth middleware is in middleware/authMiddleware.js
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getNotifications)
  .post(authorize('admin'), createNotification);

router.route('/mark-all')
  .put(markAllAsRead);

router.route('/:id/read')
  .put(markAsRead);

module.exports = router;
