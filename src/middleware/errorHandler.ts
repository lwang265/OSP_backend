import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

// Custom error class for API errors
export class ApiError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }
}

// 404 Not Found handler
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found`,
  } as ApiResponse);
};

// Global error handler
export const errorHandler = (
  err: Error | ApiError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  console.error('Error:', err);

  // Handle Zod validation errors
  if (err.name === 'ZodError') {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      message: err.message,
    } as ApiResponse);
    return;
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      message: err.message,
    } as ApiResponse);
    return;
  }

  // Handle Mongoose cast errors (invalid ObjectId)
  if (err.name === 'CastError') {
    res.status(400).json({
      success: false,
      error: 'Invalid ID format',
    } as ApiResponse);
    return;
  }

  // Handle duplicate key errors
  if ((err as NodeJS.ErrnoException).code === 'E11000') {
    res.status(409).json({
      success: false,
      error: 'Duplicate entry',
    } as ApiResponse);
    return;
  }

  // Handle custom API errors
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
    } as ApiResponse);
    return;
  }

  // Default server error
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  } as ApiResponse);
};
