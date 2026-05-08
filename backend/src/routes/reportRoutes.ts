import { Router } from 'express';
import * as notificationController from '../controllers/notificationController';
import { authMiddleware } from '../middleware/auth';
import { validate, v } from '../middleware/validate';

const router = Router();

router.use(authMiddleware);

router.post('/', validate([
  v.enum('target_type', ['user', 'item', 'resource', 'message'], '无效的举报目标类型'),
  v.required('target_id', 'body', '举报目标ID不能为空'),
  v.required('reason', 'body', '举报原因不能为空'),
  v.maxLength('reason', 255, '举报原因不能超过255个字符'),
]), notificationController.createReport);

router.get('/my', notificationController.getMyReports);

export default router;
