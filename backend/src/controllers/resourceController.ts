import { Request, Response } from 'express';
import * as resourceService from '../services/resourceService';
import { success, paginated } from '../utils/response';
import { asyncHandler } from '../middleware/asyncHandler';

export const createResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { title, description, resource_type, file_url, file_size, tags, is_free, points_required } = req.body;

  const resourceId = await resourceService.createResource(userId, {
    title, description, resource_type, file_url, file_size, tags, is_free, points_required,
  });

  success(res, { id: resourceId }, '创建成功，请发布后对外可见');
});

export const getResourceDetail = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const resource = await resourceService.getResourceDetail(id);
  success(res, resource, '获取成功');
});

export const updateResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const updateParams = req.body;

  const updatedResource = await resourceService.updateResource(id, userId, updateParams);
  success(res, updatedResource, '更新成功');
});

export const deleteResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;

  await resourceService.deleteResource(id, userId);
  success(res, null, '删除成功');
});

export const publishResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;

  await resourceService.publishResource(id, userId);
  success(res, null, '发布成功');
});

export const searchResources = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const {
    keyword, resource_type, is_free, tags, sort_by, page = 1, page_size = 10,
  } = req.query;

  const searchParams = {
    keyword: keyword as string,
    resource_type: resource_type as any,
    is_free: is_free !== undefined ? is_free === 'true' : undefined,
    tags: tags ? (Array.isArray(tags) ? tags as string[] : [tags as string]) : undefined,
    sort_by: sort_by as any,
    page: Number(page),
    page_size: Math.min(Number(page_size), 50),
  };

  const { resources, total } = await resourceService.searchResources(searchParams);
  paginated(res, resources, total, searchParams.page, searchParams.page_size, '获取成功');
});

export const getMyResources = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { page = 1, page_size = 10 } = req.query;

  const { resources, total } = await resourceService.getUserResources(
    userId, Number(page), Number(page_size)
  );

  paginated(res, resources, total, Number(page), Number(page_size), '获取成功');
});

export const downloadResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { id } = req.params;

  const fileUrl = await resourceService.downloadResource(id, userId);
  success(res, { file_url: fileUrl }, '获取下载链接成功');
});

export const likeResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  await resourceService.likeResource(id);
  success(res, null, '点赞成功');
});

export const getMyDownloads = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const { page = 1, page_size = 10 } = req.query;

  const { resources, total } = await resourceService.getUserDownloads(
    userId, Number(page), Number(page_size)
  );

  paginated(res, resources, total, Number(page), Number(page_size), '获取成功');
});

export default {
  createResource, getResourceDetail, updateResource, deleteResource,
  publishResource,
  searchResources, getMyResources, downloadResource, likeResource, getMyDownloads,
};
