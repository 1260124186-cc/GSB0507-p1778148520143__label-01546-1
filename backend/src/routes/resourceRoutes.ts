import { Router } from 'express';
import * as resourceController from '../controllers/resourceController';
import { authMiddleware } from '../middleware/auth';
import { validate, v } from '../middleware/validate';

const router = Router();

router.get('/', resourceController.searchResources);

router.get('/my/list', authMiddleware, resourceController.getMyResources);

router.get('/my/downloads', authMiddleware, resourceController.getMyDownloads);

router.get('/:id', validate([
  v.uuid('id', 'params', '无效的资源ID'),
]), resourceController.getResourceDetail);

router.post('/:id/like', validate([
  v.uuid('id', 'params', '无效的资源ID'),
]), resourceController.likeResource);

router.post('/', authMiddleware, validate([
  v.required('title', 'body', '资源标题不能为空'),
  v.maxLength('title', 100, '资源标题不能超过100个字符'),
  v.optional('resource_type', [v.enum('resource_type', ['document', 'video', 'tool', 'other'], '无效的资源类型')]),
]), resourceController.createResource);

router.put('/:id', authMiddleware, validate([
  v.uuid('id', 'params', '无效的资源ID'),
]), resourceController.updateResource);

router.delete('/:id', authMiddleware, validate([
  v.uuid('id', 'params', '无效的资源ID'),
]), resourceController.deleteResource);

router.post('/:id/publish', authMiddleware, validate([
  v.uuid('id', 'params', '无效的资源ID'),
]), resourceController.publishResource);

router.post('/:id/download', authMiddleware, validate([
  v.uuid('id', 'params', '无效的资源ID'),
]), resourceController.downloadResource);

export default router;
