import { Request, Response, NextFunction } from 'express';
import { AppError, ErrorCode } from '../utils/errors';
import { isValidUUID } from '../utils/validator';

type ValueSource = 'body' | 'params' | 'query';

interface BaseRule {
  field: string;
  source?: ValueSource;
  message?: string;
}

interface RequiredRule extends BaseRule {
  type: 'required';
}

interface UuidRule extends BaseRule {
  type: 'uuid';
}

interface EnumRule extends BaseRule {
  type: 'enum';
  values: string[];
}

interface MaxLengthRule extends BaseRule {
  type: 'maxLength';
  max: number;
}

interface MinLengthRule extends BaseRule {
  type: 'minLength';
  min: number;
}

interface CustomRule extends BaseRule {
  type: 'custom';
  validate: (value: any, req: Request) => boolean;
}

interface OptionalWrapper {
  type: 'optional';
  rules: Rule[];
  field: string;
  source?: ValueSource;
  message?: string;
}

type InnerRule = RequiredRule | UuidRule | EnumRule | MaxLengthRule | MinLengthRule | CustomRule;
type Rule = InnerRule | OptionalWrapper;

function getSourceValue(req: Request, source: ValueSource, field: string): any {
  if (source === 'params') return req.params[field];
  if (source === 'query') return req.query[field];
  return req.body?.[field];
}

function applyRule(rule: InnerRule, req: Request): string | null {
  const source = rule.source ?? 'body';
  const value = getSourceValue(req, source, rule.field);

  switch (rule.type) {
    case 'required': {
      if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
        return rule.message ?? `${rule.field}不能为空`;
      }
      return null;
    }
    case 'uuid': {
      if (value !== undefined && value !== null && value !== '' && !isValidUUID(String(value))) {
        return rule.message ?? `无效的${rule.field}`;
      }
      return null;
    }
    case 'enum': {
      if (value !== undefined && value !== null && value !== '' && !rule.values.includes(value)) {
        return rule.message ?? `无效的${rule.field}`;
      }
      return null;
    }
    case 'maxLength': {
      if (typeof value === 'string' && value.length > rule.max) {
        return rule.message ?? `${rule.field}不能超过${rule.max}个字符`;
      }
      return null;
    }
    case 'minLength': {
      if (typeof value === 'string' && value.length < rule.min) {
        return rule.message ?? `${rule.field}不能少于${rule.min}个字符`;
      }
      return null;
    }
    case 'custom': {
      if (!rule.validate(value, req)) {
        return rule.message ?? `${rule.field}格式不正确`;
      }
      return null;
    }
  }
}

export function validate(rules: Rule[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    for (const rule of rules) {
      if (rule.type === 'optional') {
        const source = rule.source ?? 'body';
        const value = getSourceValue(req, source, rule.field);
        if (value === undefined || value === null || value === '') continue;
        for (const inner of rule.rules) {
          const innerWithSource = { ...inner, source: rule.source ?? inner.source };
          const errMsg = applyRule(innerWithSource as InnerRule, req);
          if (errMsg) throw AppError.badRequest(errMsg, ErrorCode.VALIDATION_ERROR);
        }
        continue;
      }
      const errMsg = applyRule(rule, req);
      if (errMsg) throw AppError.badRequest(errMsg, ErrorCode.VALIDATION_ERROR);
    }
    next();
  };
}

export const v = {
  required: (field: string, source?: ValueSource, message?: string): RequiredRule => ({
    type: 'required', field, source, message,
  }),
  uuid: (field: string, source?: ValueSource, message?: string): UuidRule => ({
    type: 'uuid', field, source, message,
  }),
  enum: (field: string, values: string[], message?: string): EnumRule => ({
    type: 'enum', field, values, message,
  }),
  maxLength: (field: string, max: number, message?: string): MaxLengthRule => ({
    type: 'maxLength', field, max, message,
  }),
  minLength: (field: string, min: number, message?: string): MinLengthRule => ({
    type: 'minLength', field, min, message,
  }),
  custom: (field: string, validate: (value: any, req: Request) => boolean, sourceOrMessage?: ValueSource | string, message?: string): CustomRule => {
    let src: ValueSource | undefined;
    let msg: string | undefined;
    if (sourceOrMessage === 'body' || sourceOrMessage === 'params' || sourceOrMessage === 'query') {
      src = sourceOrMessage;
      msg = message;
    } else {
      msg = sourceOrMessage;
    }
    return { type: 'custom', field, validate, source: src, message: msg };
  },
  optional: (field: string, rules: InnerRule[], source?: ValueSource): OptionalWrapper => ({
    type: 'optional', field, rules, source,
  }),
};
