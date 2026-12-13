const router = require('express').Router();
const notificationController = require('../Controller/notificationController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/', authMiddleware, notificationController.find)

router.get('/unread-count', authMiddleware, notificationController.unreadCount)

router.put('/read-all', authMiddleware, notificationController.markAllAsRead)

router.put('/:id/read', authMiddleware, notificationController.markAsRead)

router.delete('/:id', authMiddleware, notificationController.remove)

module.exports = router
