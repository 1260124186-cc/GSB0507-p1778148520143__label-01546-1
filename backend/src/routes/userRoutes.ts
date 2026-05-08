import { Router } from 'express';
import * as userController from '../controllers/userController';
import * as orderController from '../controllers/orderController';
import { authMiddleware } from '../middleware/auth';
import { validate, v } from '../middleware/validate';
import { isValidUsername, isValidPassword, isValidEmail, isValidPhone } from '../utils/validator';

const router = Router();

router.post('/register', validate([
  v.required('username', 'body', '用户名不能为空'),
  v.custom('username', (val) => isValidUsername(val), '用户名格式不正确，应为3-20个字符，字母开头，只能包含字母、数字、下划线'),
  v.required('password', 'body', '密码不能为空'),
  v.custom('password', (val) => isValidPassword(val), '密码格式不正确，应为6-20个字符，必须包含字母和数字'),
  v.required('email', 'body', '邮箱不能为空'),
  v.custom('email', (val) => isValidEmail(val), '邮箱格式不正确'),
  v.optional('phone', [v.custom('phone', (val) => isValidPhone(val), '手机号格式不正确')]),
]), userController.register);

router.post('/login', validate([
  v.required('username', 'body', '用户名不能为空'),
  v.required('password', 'body', '密码不能为空'),
]), userController.login);

router.get('/profile', authMiddleware, userController.getProfile);

router.put('/profile', authMiddleware, validate([
  v.optional('phone', [v.custom('phone', (val) => isValidPhone(val), '手机号格式不正确')]),
]), userController.updateProfile);

router.put('/password', authMiddleware, validate([
  v.required('old_password', 'body', '原密码不能为空'),
  v.required('new_password', 'body', '新密码不能为空'),
  v.custom('new_password', (val) => isValidPassword(val), '新密码格式不正确，应为6-20个字符，必须包含字母和数字'),
]), userController.changePassword);

router.get('/:id', validate([
  v.required('id', 'params', '用户ID不能为空'),
]), userController.getUserPublicInfo);

router.get('/:id/reviews', validate([
  v.uuid('id', 'params', '无效的用户ID'),
]), orderController.getUserReviews);

export default router;
