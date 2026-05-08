/**
 * 用户控制器模块
 * 处理用户相关的HTTP请求，调用服务层方法并返回响应
 */

import { Request, Response } from 'express';
import * as userService from '../services/userService';
import { success } from '../utils/response';
import { asyncHandler } from '../middleware/asyncHandler';

/**
 * 用户注册
 * POST /api/users/register
 *
 * @param req - 请求对象，body包含 { username, password, email, phone? }
 * @param res - 响应对象
 */
export const register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { username, password, email, phone } = req.body;

  const result = await userService.register({ username, password, email, phone });

  success(res, result, '注册成功');
});

/**
 * 用户登录
 * POST /api/users/login
 *
 * @param req - 请求对象，body包含 { username, password }
 * @param res - 响应对象
 */
export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;

  const result = await userService.login({ username, password });

  success(res, result, '登录成功');
});

/**
 * 获取当前登录用户信息
 * GET /api/users/profile
 * 需要登录（authMiddleware）
 *
 * @param req - 请求对象，user由认证中间件设置
 * @param res - 响应对象
 */
export const getProfile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;

  const user = await userService.getUserById(userId);

  success(res, user, '获取成功');
});

/**
 * 获取其他用户的公开信息
 * GET /api/users/:id
 *
 * @param req - 请求对象，params包含用户ID
 * @param res - 响应对象
 */
export const getUserPublicInfo = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const user = await userService.getUserPublicInfo(id);

  success(res, user, '获取成功');
});

/**
 * 更新用户信息
 * PUT /api/users/profile
 * 需要登录
 *
 * @param req - 请求对象，body包含更新的字段
 * @param res - 响应对象
 */
export const updateProfile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { real_name, phone, avatar, school, campus, dormitory, student_id } = req.body;

  const updatedUser = await userService.updateUser(userId, {
    real_name,
    phone,
    avatar,
    school,
    campus,
    dormitory,
    student_id,
  });

  success(res, updatedUser, '更新成功');
});

/**
 * 修改密码
 * PUT /api/users/password
 * 需要登录
 *
 * @param req - 请求对象，body包含 { old_password, new_password }
 * @param res - 响应对象
 */
export const changePassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { old_password, new_password } = req.body;

  await userService.changePassword(userId, old_password, new_password);

  success(res, null, '密码修改成功');
});

// 导出所有控制器方法
export default {
  register,
  login,
  getProfile,
  getUserPublicInfo,
  updateProfile,
  changePassword,
};
