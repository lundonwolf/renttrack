/**
 * Request Validation Middleware
 * Validates request data using express-validator
 */

import { Request, Response, NextFunction } from 'express';
import { validationResult, body, param, query } from 'express-validator';

/**
 * Middleware to check validation results
 */
export const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }
  
  next();
};

/**
 * Validation rules for user registration
 */
export const validateRegister = [
  body('email').isEmail().withMessage('Must be a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('name').notEmpty().withMessage('Name is required'),
  validate,
];

/**
 * Validation rules for user login
 */
export const validateLogin = [
  body('email').isEmail().withMessage('Must be a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

/**
 * Validation rules for creating a renter
 */
export const validateCreateRenter = [
  body('name').notEmpty().withMessage('Name is required'),
  body('phone').optional().isMobilePhone('any').withMessage('Must be a valid phone number'),
  body('monthlyRent')
    .isFloat({ min: 0 })
    .withMessage('Monthly rent must be a positive number'),
  body('notes').optional().isString(),
  validate,
];

/**
 * Validation rules for updating a renter
 */
export const validateUpdateRenter = [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('phone').optional().isMobilePhone('any').withMessage('Must be a valid phone number'),
  body('monthlyRent')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Monthly rent must be a positive number'),
  body('notes').optional().isString(),
  body('active').optional().isBoolean(),
  validate,
];

/**
 * Validation rules for creating a payment
 */
export const validateCreatePayment = [
  body('renterId').isUUID().withMessage('Valid renter ID is required'),
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
  body('date').optional().isISO8601().withMessage('Must be a valid date'),
  body('month')
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage('Month must be between 1 and 12'),
  body('year')
    .optional()
    .isInt({ min: 2000, max: 2100 })
    .withMessage('Year must be between 2000 and 2100'),
  body('notes').optional().isString(),
  validate,
];

/**
 * Validation rules for updating a payment
 */
export const validateUpdatePayment = [
  body('amount')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
  body('date').optional().isISO8601().withMessage('Must be a valid date'),
  body('month')
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage('Month must be between 1 and 12'),
  body('year')
    .optional()
    .isInt({ min: 2000, max: 2100 })
    .withMessage('Year must be between 2000 and 2100'),
  body('status')
    .optional()
    .isIn(['PENDING', 'PARTIAL', 'PAID', 'OVERDUE'])
    .withMessage('Invalid status'),
  body('notes').optional().isString(),
  validate,
];

/**
 * Validation rule for UUID parameters
 */
export const validateUuidParam = (paramName: string = 'id') => [
  param(paramName).isUUID().withMessage(`${paramName} must be a valid UUID`),
  validate,
];
