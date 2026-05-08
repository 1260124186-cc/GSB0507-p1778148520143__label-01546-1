import { Request, Response } from 'express';
import * as orderService from '../services/orderService';
import { success, paginated } from '../utils/response';
import { asyncHandler } from '../middleware/asyncHandler';

export const createOrder = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const buyerId = req.user!.userId;
  const { item_id, delivery_method, delivery_address, remark } = req.body;

  const result = await orderService.createOrder(buyerId, {
    item_id, delivery_method, delivery_address, remark,
  });

  success(res, result, '下单成功');
});

export const getOrderDetail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;

  const order = await orderService.getOrderDetail(id, userId);
  const reviews = await orderService.getOrderReviews(id);

  success(res, { ...order, reviews }, '获取成功');
});

export const payOrder = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const buyerId = req.user!.userId;
  const { id } = req.params;
  const { payment_method } = req.body;

  await orderService.payOrder(id, buyerId, payment_method);
  success(res, null, '支付成功');
});

export const shipOrder = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const sellerId = req.user!.userId;
  const { id } = req.params;

  await orderService.shipOrder(id, sellerId);
  success(res, null, '发货成功');
});

export const completeOrder = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const buyerId = req.user!.userId;
  const { id } = req.params;

  await orderService.completeOrder(id, buyerId);
  success(res, null, '确认收货成功');
});

export const cancelOrder = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;

  await orderService.cancelOrder(id, userId);
  success(res, null, '取消成功');
});

export const getBuyerOrders = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { status, page = 1, page_size = 10 } = req.query;

  const { orders, total } = await orderService.getUserOrders(
    userId, 'buyer', status as string, Number(page), Number(page_size)
  );

  paginated(res, orders, total, Number(page), Number(page_size), '获取成功');
});

export const getSellerOrders = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { status, page = 1, page_size = 10 } = req.query;

  const { orders, total } = await orderService.getUserOrders(
    userId, 'seller', status as string, Number(page), Number(page_size)
  );

  paginated(res, orders, total, Number(page), Number(page_size), '获取成功');
});

export const createReview = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const reviewerId = req.user!.userId;
  const { id } = req.params;
  const { rating, content, images, is_anonymous } = req.body;

  const reviewId = await orderService.createReview(reviewerId, {
    order_id: id, rating: Number(rating), content, images, is_anonymous,
  });

  success(res, { id: reviewId }, '评价成功');
});

export const getUserReviews = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { page = 1, page_size = 10 } = req.query;

  const { reviews, total } = await orderService.getUserReviews(
    id, Number(page), Number(page_size)
  );

  paginated(res, reviews, total, Number(page), Number(page_size), '获取成功');
});

export default {
  createOrder, getOrderDetail, payOrder, shipOrder, completeOrder,
  cancelOrder, getBuyerOrders, getSellerOrders, createReview, getUserReviews,
};
