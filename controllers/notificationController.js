const Notification = require('../models/Notification');
const ErrorResponse = require('../utils/errorResponse');

exports.getNotifications = async (req, res, next) => {
  try {
    let notifications = await Notification.find({ user: req.user.id }).sort('-createdAt');

    if (notifications.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No data found',
        count: 0,
        data: []
      });
    }

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications
    });
  } catch (error) {
    next(error);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    let notification = await Notification.findById(req.params.id);

    if (!notification) {
      return next(new ErrorResponse('Notification not found', 404));
    }

    // Make sure user owns notification
    if (notification.user.toString() !== req.user.id) {
      return next(new ErrorResponse('Not authorized', 401));
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
      success: true,
      data: notification
    });
  } catch (error) {
    next(error);
  }
};

exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user.id, isRead: false },
      { isRead: true }
    );

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};

exports.createNotification = async (req, res, next) => {
  try {
    const { user, title, message } = req.body;
    
    const notification = await Notification.create({
      user,
      title,
      message,
      isRead: false
    });

    res.status(201).json({
      success: true,
      data: notification
    });
  } catch (error) {
    next(error);
  }
};
