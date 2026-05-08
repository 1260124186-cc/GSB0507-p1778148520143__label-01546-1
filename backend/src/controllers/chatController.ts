import { Request, Response } from 'express';
import * as chatService from '../services/chatService';
import { success, paginated } from '../utils/response';
import { AppError } from '../utils/errors';
import { asyncHandler } from '../middleware/asyncHandler';

export const sendMessage = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const senderId = req.user!.userId;
  const { session_id, receiver_id, item_id, content, message_type } = req.body;

  if (receiver_id && receiver_id === senderId) {
    throw AppError.badRequest('不能给自己发消息');
  }

  const messageId = await chatService.sendMessage(senderId, {
    session_id, receiver_id, item_id, content, message_type,
  });

  success(res, { id: messageId }, '发送成功');
});

export const getSessions = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { page = 1, page_size = 20 } = req.query;

  const { sessions, total } = await chatService.getUserSessions(
    userId, Number(page), Number(page_size)
  );

  paginated(res, sessions, total, Number(page), Number(page_size), '获取成功');
});

export const getMessages = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const { page = 1, page_size = 50 } = req.query;

  const { messages, total } = await chatService.getSessionMessages(
    id, userId, Number(page), Number(page_size)
  );

  paginated(res, messages, total, Number(page), Number(page_size), '获取成功');
});

export const getUnreadCount = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const count = await chatService.getUnreadCount(userId);
  success(res, { count }, '获取成功');
});

export const markAsRead = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;

  await chatService.markAsRead(id, userId);
  success(res, null, '标记成功');
});

export default {
  sendMessage, getSessions, getMessages, getUnreadCount, markAsRead,
};
