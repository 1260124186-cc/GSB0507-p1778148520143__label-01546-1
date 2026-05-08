import { Router } from 'express';
import * as itemController from '../controllers/itemController';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/auth';
import { validate, v } from '../middleware/validate';
import { isValidPrice } from '../utils/validator';

const router = Router();

router.get('/', itemController.searchItems);

router.get('/categories', itemController.getCategories);

router.get('/my/list', authMiddleware, itemController.getMyItems);

router.get('/my/favorites', authMiddleware, itemController.getMyFavorites);

router.get('/:id', validate([
  v.uuid('id', 'params', '无效的物品ID'),
]), optionalAuthMiddleware, itemController.getItemDetail);

router.post('/', authMiddleware, validate([
  v.required('title', 'body', '物品标题不能为空'),
  v.maxLength('title', 100, '物品标题不能超过100个字符'),
  v.required('price', 'body', '物品价格不能为空'),
  v.custom('price', (val) => isValidPrice(Number(val)), '价格格式不正确'),
  v.optional('original_price', [v.custom('original_price', (val) => isValidPrice(Number(val)), '原价格式不正确')]),
  v.optional('condition_level', [v.enum('condition_level', ['new', 'like_new', 'good', 'fair', 'poor'], '新旧程度参数不正确')]),
]), itemController.createItem);

router.post('/:id/publish', authMiddleware, validate([
  v.uuid('id', 'params', '无效的物品ID'),
]), itemController.publishItem);

router.put('/:id', authMiddleware, validate([
  v.uuid('id', 'params', '无效的物品ID'),
  v.optional('price', [v.custom('price', (val) => isValidPrice(Number(val)), '价格格式不正确')]),
  v.optional('original_price', [v.custom('original_price', (val) => isValidPrice(Number(val)), '原价格式不正确')]),
]), itemController.updateItem);

router.delete('/:id', authMiddleware, validate([
  v.uuid('id', 'params', '无效的物品ID'),
]), itemController.deleteItem);

router.post('/:id/favorite', authMiddleware, validate([
  v.uuid('id', 'params', '无效的物品ID'),
]), itemController.favoriteItem);

router.delete('/:id/favorite', authMiddleware, validate([
  v.uuid('id', 'params', '无效的物品ID'),
]), itemController.unfavoriteItem);

export default router;
