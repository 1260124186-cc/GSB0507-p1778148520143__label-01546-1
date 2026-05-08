import { Request, Response, NextFunction } from 'express';
import { error } from '../utils/response';
import {
  isEmpty,
  isValidUUID,
  isValidOrderId,
  isValidPrice,
  isValidRating,
  isValidEmail,
  isValidPhone,
  isValidUsername,
  isValidPassword,
  isValidStudentId,
  isValidItemCondition,
  isValidDeliveryMethod,
  isValidMessageType,
  isValidResourceType,
  isValidReportTargetType,
  isInEnum,
  toNumber,
  isNullOrUndefined,
} from '../utils/validator';

export type ValidationSource = 'params' | 'body' | 'query';

export type Validator = (value: any, source: Record<string, any>) => string | undefined;

export interface ValidationRule {
  field: string;
  source?: ValidationSource;
  required?: boolean;
  validators: Validator[];
}

export interface CrossFieldRule {
  fields: string[];
  source?: ValidationSource;
  requiredOneOf?: boolean;
  message: string;
}

export const v = {
  required: (message: string): Validator =>
    (value: any) => isNullOrUndefined(value) || isEmpty(value) ? message : undefined,

  uuid: (message = '无效的UUID格式'): Validator =>
    (value: any) => value !== undefined && !isValidUUID(String(value)) ? message : undefined,

  orderId: (message = '无效的订单ID或订单号'): Validator =>
    (value: any) => value !== undefined && !isValidOrderId(String(value)) ? message : undefined,

  price: (message = '价格格式不正确'): Validator =>
    (value: any) => {
      if (isNullOrUndefined(value)) return undefined;
      const num = toNumber(value);
      return num === undefined || !isValidPrice(num) ? message : undefined;
    },

  rating: (message = '评分必须是1-5的整数'): Validator =>
    (value: any) => {
      if (isNullOrUndefined(value)) return undefined;
      const num = toNumber(value);
      return num === undefined || !isValidRating(num) ? message : undefined;
    },

  email: (message = '邮箱格式不正确'): Validator =>
    (value: any) => value !== undefined && !isValidEmail(String(value)) ? message : undefined,

  phone: (message = '手机号格式不正确'): Validator =>
    (value: any) => value !== undefined && !isValidPhone(String(value)) ? message : undefined,

  username: (message = '用户名格式不正确，应为3-20个字符，字母开头，只能包含字母、数字、下划线'): Validator =>
    (value: any) => value !== undefined && !isValidUsername(String(value)) ? message : undefined,

  password: (message = '密码格式不正确，应为6-20个字符，必须包含字母和数字'): Validator =>
    (value: any) => value !== undefined && !isValidPassword(String(value)) ? message : undefined,

  studentId: (message = '学号格式不正确'): Validator =>
    (value: any) => value !== undefined && !isValidStudentId(String(value)) ? message : undefined,

  itemCondition: (message = '新旧程度参数不正确'): Validator =>
    (value: any) => value !== undefined && !isValidItemCondition(String(value)) ? message : undefined,

  deliveryMethod: (message = '无效的交付方式'): Validator =>
    (value: any) => value !== undefined && !isValidDeliveryMethod(String(value)) ? message : undefined,

  messageType: (message = '无效的消息类型'): Validator =>
    (value: any) => value !== undefined && !isValidMessageType(String(value)) ? message : undefined,

  resourceType: (message = '无效的资源类型'): Validator =>
    (value: any) => value !== undefined && !isValidResourceType(String(value)) ? message : undefined,

  reportTargetType: (message = '无效的举报目标类型'): Validator =>
    (value: any) => value !== undefined && !isValidReportTargetType(String(value)) ? message : undefined,

  enum: <T extends string>(validValues: readonly T[], message: string): Validator =>
    (value: any) => value !== undefined && !isInEnum(String(value), validValues) ? message : undefined,

  minLength: (min: number, message: string): Validator =>
    (value: any) => {
      if (isNullOrUndefined(value)) return undefined;
      const str = String(value);
      return str.length < min ? message : undefined;
    },

  maxLength: (max: number, message: string): Validator =>
    (value: any) => {
      if (isNullOrUndefined(value)) return undefined;
      const str = String(value);
      return str.length > max ? message : undefined;
    },

  min: (minValue: number, message: string): Validator =>
    (value: any) => {
      if (isNullOrUndefined(value)) return undefined;
      const num = toNumber(value);
      return num === undefined || num < minValue ? message : undefined;
    },

  max: (maxValue: number, message: string): Validator =>
    (value: any) => {
      if (isNullOrUndefined(value)) return undefined;
      const num = toNumber(value);
      return num === undefined || num > maxValue ? message : undefined;
    },

  custom: (validator: (value: any, source: Record<string, any>) => string | undefined): Validator =>
    (value, source) => validator(value, source),
};

export const validate = (rules: ValidationRule[], crossRules: CrossFieldRule[] = []) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    for (const rule of rules) {
      const source = rule.source || 'body';
      const sourceObj = req[source] as Record<string, any>;
      const value = sourceObj[rule.field];

      if (rule.required) {
        if (isNullOrUndefined(value) || (typeof value === 'string' && isEmpty(value))) {
          error(res, `${rule.field}不能为空`);
          return;
        }
      }

      const hasValue = !isNullOrUndefined(value) && !(typeof value === 'string' && isEmpty(value));
      if (hasValue) {
        for (const validator of rule.validators) {
          const errorMessage = validator(value, sourceObj);
          if (errorMessage) {
            error(res, errorMessage);
            return;
          }
        }
      }
    }

    for (const rule of crossRules) {
      const source = rule.source || 'body';
      const sourceObj = req[source] as Record<string, any>;

      if (rule.requiredOneOf) {
        const hasValue = rule.fields.some(field => {
          const val = sourceObj[field];
          return !isNullOrUndefined(val) && !(typeof val === 'string' && isEmpty(val));
        });
        if (!hasValue) {
          error(res, rule.message);
          return;
        }
      }
    }

    next();
  };
};

export const validateBody = (rules: Omit<ValidationRule, 'source'>[], crossRules: Omit<CrossFieldRule, 'source'>[] = []) => {
  return validate(
    rules.map(r => ({ ...r, source: 'body' as ValidationSource })),
    crossRules.map(r => ({ ...r, source: 'body' as ValidationSource }))
  );
};

export const validateParams = (rules: Omit<ValidationRule, 'source'>[]) => {
  return validate(rules.map(r => ({ ...r, source: 'params' as ValidationSource })));
};

export const validateQuery = (rules: Omit<ValidationRule, 'source'>[]) => {
  return validate(rules.map(r => ({ ...r, source: 'query' as ValidationSource })));
};
