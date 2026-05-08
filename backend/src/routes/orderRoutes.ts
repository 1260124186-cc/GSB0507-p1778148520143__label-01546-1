import { Router } from 'express';
import * as orderController from '../controllers/orderController';
import { authMiddleware } from '../middleware/auth';
import { validate, v } from '../middleware/validate';
import { isValidUUID, isValidOrderId, isValidRating } from '../utils/validator';

const router = Router();

router.use(authMiddleware);

router.get('/buyer', orderController.getBuyerOrders);

router.get('/seller', orderController.getSellerOrders);

router.post('/', validate([
  v.required('item_id', 'body', '物品ID不能为空'),
  v.custom('item_id', (val) => isValidUUID(val), '无效的物品ID'),
  v.optional('delivery_method', [v.enum('delivery_method', ['face_to_face', 'express', 'self_pickup'], '无效的交付方式')]),
]), orderController.createOrder);

router.get('/:id', validate([
  v.custom('id', (val) => isValidOrderId(val), 'params', '无效的订单ID或订单号'),
]), orderController.getOrderDetail);

router.post('/:id/pay', validate([
  v.custom('id', (val) => isValidOrderId(val), 'params', '无效的订单ID或订单号'),
  v.required('payment_method', 'body', '支付方式不能为空'),
]), orderController.payOrder);

router.post('/:id/ship', validate([
  v.custom('id', (val) => isValidOrderId(val), 'params', '无效的订单ID或订单号'),
]), orderController.shipOrder);

router.post('/:id/complete', validate([
  v.custom('id', (val) => isValidOrderId(val), 'params', '无效的订单ID或订单号'),
]), orderController.completeOrder);

router.post('/:id/cancel', validate([
  v.custom('id', (val) => isValidOrderId(val), 'params', '无效的订单ID或订单号'),
]), orderController.cancelOrder);

router.post('/:id/review', validate([
  v.custom('id', (val) => isValidOrderId(val), 'params', '无效的订单ID或订单号'),
  v.required('rating', 'body', '评分不能为空'),
  v.custom('rating', (val) => isValidRating(Number(val)), '评分必须是1-5的整数'),
]), orderController.createReview);

export default router;
