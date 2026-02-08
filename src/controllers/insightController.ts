import { Request, Response, NextFunction } from 'express';
import { aiService } from '../services';
import { ObjectIdSchema } from '../middleware/validation';
import { ApiResponse } from '../types';

/**
 * Trigger AI analysis for survey responses
 * POST /api/surveys/:id/insights
 */
export const generateInsights = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = req.params.id as string;
    ObjectIdSchema.parse({ id });
    const insight = await aiService.generateInsights(id);

    res.status(201).json({
      success: true,
      data: insight,
      message: 'AI insights generated successfully',
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Get existing AI insights for a survey
 * GET /api/surveys/:id/insights
 */
export const getInsights = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = req.params.id as string;
    ObjectIdSchema.parse({ id });
    const insight = await aiService.getInsights(id);

    if (!insight) {
      res.status(404).json({
        success: false,
        error: 'No insights found. Use POST to generate insights first.',
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      data: insight,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};
