import { v, validateBody, validateParams, validate } from '../middleware/validation';
import type { CrossFieldRule, ValidationRule } from '../middleware/validation';

export const userValidations = {
  register: validateBody([
    { field: 'username', required: true, validators: [v.username()] },
    { field: 'password', required: true, validators: [v.password()] },
    { field: 'email', required: true, validators: [v.email()] },
    { field: 'phone', validators: [v.phone()] },
  ]),

  login: validateBody([
    { field: 'username', required: true, validators: [] },
    { field: 'password', required: true, validators: [] },
  ]),

  updateProfile: validateBody([
    { field: 'phone', validators: [v.phone()] },
  ]),

  changePassword: validateBody([
    { field: 'old_password', required: true, validators: [] },
    { field: 'new_password', required: true, validators: [v.password()] },
  ]),

  userIdParam: validateParams([
    { field: 'id', validators: [v.uuid('无效的用户ID')] },
  ]),
};

export const itemValidations = {
  createItem: validateBody([
    { field: 'title', required: true, validators: [v.maxLength(100, '物品标题不能超过100个字符')] },
    { field: 'price', required: true, validators: [v.price()] },
    { field: 'original_price', validators: [v.price()] },
    { field: 'condition_level', validators: [v.itemCondition()] },
  ]),

  updateItem: validate([
    { field: 'id', source: 'params', validators: [v.uuid('无效的物品ID')] },
    { field: 'price', source: 'body', validators: [v.price()] },
    { field: 'original_price', source: 'body', validators: [v.price()] },
  ]),

  itemIdParam: validateParams([
    { field: 'id', validators: [v.uuid('无效的物品ID')] },
  ]),
};

export const orderValidations = {
  createOrder: validateBody([
    { field: 'item_id', required: true, validators: [v.uuid('无效的物品ID')] },
    { field: 'delivery_method', validators: [v.deliveryMethod()] },
  ]),

  payOrder: validate([
    { field: 'id', source: 'params', validators: [v.orderId()] },
    { field: 'payment_method', source: 'body', required: true, validators: [] },
  ]),

  createReview: validate([
    { field: 'id', source: 'params', validators: [v.orderId()] },
    { field: 'rating', source: 'body', required: true, validators: [v.rating()] },
  ]),

  orderIdParam: validateParams([
    { field: 'id', validators: [v.orderId()] },
  ]),
};

export const chatValidations = {
  sendMessage: validateBody(
    [
      { field: 'content', required: true, validators: [v.maxLength(1000, '消息内容不能超过1000个字符')] },
      { field: 'session_id', validators: [v.uuid('无效的会话ID')] },
      { field: 'receiver_id', validators: [v.uuid('无效的接收者ID')] },
      { field: 'message_type', validators: [v.messageType()] },
    ],
    [
      { fields: ['session_id', 'receiver_id'], requiredOneOf: true, message: '必须提供会话ID或接收者ID' },
    ]
  ),

  sessionIdParam: validateParams([
    { field: 'id', validators: [v.uuid('无效的会话ID')] },
  ]),
};

export const resourceValidations = {
  createResource: validateBody([
    { field: 'title', required: true, validators: [v.maxLength(100, '资源标题不能超过100个字符')] },
    { field: 'resource_type', validators: [v.resourceType()] },
  ]),

  resourceIdParam: validateParams([
    { field: 'id', validators: [v.uuid('无效的资源ID')] },
  ]),
};

export const notificationValidations = {
  createReport: validateBody([
    { field: 'target_type', required: true, validators: [v.reportTargetType()] },
    { field: 'target_id', required: true, validators: [] },
    { field: 'reason', required: true, validators: [v.maxLength(255, '举报原因不能超过255个字符')] },
  ]),
};
