import { Request, Response, NextFunction } from 'express';
import { responseService } from '../services';
import {
  SubmitResponseSchema,
  TokenParamSchema,
  ObjectIdSchema,
} from '../middleware/validation';
import { ApiResponse } from '../types';

/**
 * Submit a response for a survey
 * POST /api/surveys/token/:token/responses
 */
export const submitResponse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.params.token as string;
    TokenParamSchema.parse({ token });
    const validatedData = SubmitResponseSchema.parse(req.body);
    const response = await responseService.submitResponse(token, validatedData);

    res.status(201).json({
      success: true,
      data: response,
      message: 'Response submitted successfully',
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all responses for a survey (admin)
 * GET /api/surveys/:id/responses
 */
export const getResponses = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = req.params.id as string;
    ObjectIdSchema.parse({ id });
    const responses = await responseService.getResponsesBySurveyId(id);
    const count = responses.length;

    res.json({
      success: true,
      data: {
        count,
        responses,
      },
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};
