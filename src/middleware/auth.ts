import { Request, Response, NextFunction } from 'express';
import { config } from '../config';

/**
 * Middleware to authenticate admin requests using API key
 */
export const adminAuth = (req: Request, res: Response, next: NextFunction): void => {
  const apiKey = req.headers['x-api-key'] as string;

  if (!apiKey) {
    res.status(401).json({
      success: false,
      error: 'API key is required. Please provide X-API-Key header.',
    });
    return;
  }

  if (apiKey !== config.adminApiKey) {
    res.status(403).json({
      success: false,
      error: 'Invalid API key.',
    });
    return;
  }

  next();
};
