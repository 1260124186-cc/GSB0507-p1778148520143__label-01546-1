import { Request, Response } from 'express';
import * as notificationService from '../services/notificationService';
import { success, paginated } from '../utils/response';
import { asyncHandler } from '../middleware/asyncHandler';

export const getNotifications = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { page = 1, page_size = 20, unread_only = 'false' } = req.query;

  const { notifications, total } = await notificationService.getUserNotifications(
    userId, Number(page), Number(page_size), unread_only === 'true'
  );

  paginated(res, notifications, total, Number(page), Number(page_size), '获取成功');
});

export const getUnreadCount = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const count = await notificationService.getUnreadCount(userId);
  success(res, { count }, '获取成功');
});

export const markAsRead = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;

  await notificationService.markAsRead(Number(id), userId);
  success(res, null, '标记成功');
});

export const markAllAsRead = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  await notificationService.markAllAsRead(userId);
  success(res, null, '全部标记成功');
});

export const deleteNotification = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;

  await notificationService.deleteNotification(Number(id), userId);
  success(res, null, '删除成功');
});

export const createReport = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const reporterId = req.user!.userId;
  const { target_type, target_id, reason, description, images } = req.body;

  const reportId = await notificationService.createReport(reporterId, {
    target_type, target_id, reason, description, images,
  });

  success(res, { id: reportId }, '举报成功，我们会尽快处理');
});

export const getMyReports = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { page = 1, page_size = 10 } = req.query;

  const { reports, total } = await notificationService.getUserReports(
    userId, Number(page), Number(page_size)
  );

  paginated(res, reports, total, Number(page), Number(page_size), '获取成功');
});

export default {
  getNotifications, getUnreadCount, markAsRead, markAllAsRead,
  deleteNotification, createReport, getMyReports,
};
