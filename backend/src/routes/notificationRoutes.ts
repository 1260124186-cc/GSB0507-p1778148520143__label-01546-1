import { Router } from 'express';
import * as notificationController from '../controllers/notificationController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/', notificationController.getNotifications);

router.get('/unread-count', notificationController.getUnreadCount);

router.post('/read-all', notificationController.markAllAsRead);

router.post('/:id/read', notificationController.markAsRead);

router.delete('/:id', notificationController.deleteNotification);

export default router;
