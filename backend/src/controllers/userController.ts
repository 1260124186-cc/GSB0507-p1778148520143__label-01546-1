import { Request, Response } from 'express';
import * as userService from '../services/userService';
import { success } from '../utils/response';
import { asyncHandler } from '../middleware/asyncHandler';

export const register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { username, password, email, phone } = req.body;

  const result = await userService.register({ username, password, email, phone });

  success(res, result, '注册成功');
});

export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;

  const result = await userService.login({ username, password });

  success(res, result, '登录成功');
});

export const getProfile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;

  const user = await userService.getUserById(userId);

  success(res, user, '获取成功');
});

export const getUserPublicInfo = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const user = await userService.getUserPublicInfo(id);

  success(res, user, '获取成功');
});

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

export const changePassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { old_password, new_password } = req.body;

  await userService.changePassword(userId, old_password, new_password);

  success(res, null, '密码修改成功');
});

export default {
  register,
  login,
  getProfile,
  getUserPublicInfo,
  updateProfile,
  changePassword,
};
