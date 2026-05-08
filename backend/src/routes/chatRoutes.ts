import { Router } from 'express';
import * as chatController from '../controllers/chatController';
import { authMiddleware } from '../middleware/auth';
import { validate, v } from '../middleware/validate';

const router = Router();

router.use(authMiddleware);

router.get('/sessions', chatController.getSessions);

router.get('/sessions/:id/messages', validate([
  v.uuid('id', 'params', '无效的会话ID'),
]), chatController.getMessages);

router.post('/sessions/:id/read', validate([
  v.uuid('id', 'params', '无效的会话ID'),
]), chatController.markAsRead);

router.post('/messages', validate([
  v.required('content', 'body', '消息内容不能为空'),
  v.maxLength('content', 1000, '消息内容不能超过1000个字符'),
  v.custom('session_id', (val, req) => {
    if (!val && !req.body.receiver_id) return false;
    return true;
  }, '必须提供会话ID或接收者ID'),
  v.optional('session_id', [v.uuid('session_id', 'body', '无效的会话ID')]),
  v.optional('receiver_id', [v.uuid('receiver_id', 'body', '无效的接收者ID')]),
  v.optional('message_type', [v.enum('message_type', ['text', 'image', 'item'], '无效的消息类型')]),
]), chatController.sendMessage);

router.get('/unread-count', chatController.getUnreadCount);

export default router;
