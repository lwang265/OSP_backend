import { Request, Response, NextFunction } from 'express';
import { surveyService } from '../services';
import {
  CreateSurveySchema,
  UpdateSurveySchema,
  ObjectIdSchema,
  TokenParamSchema,
} from '../middleware/validation';
import { ApiResponse } from '../types';

/**
 * Create a new survey
 * POST /api/surveys
 */
export const createSurvey = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = CreateSurveySchema.parse(req.body);
    const survey = await surveyService.createSurvey(validatedData);

    res.status(201).json({
      success: true,
      data: survey,
      message: 'Survey created successfully',
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all surveys (admin)
 * GET /api/surveys
 */
export const getAllSurveys = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const surveys = await surveyService.getAllSurveys();

    res.json({
      success: true,
      data: surveys,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Get survey by ID (admin)
 * GET /api/surveys/:id
 */
export const getSurveyById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = req.params.id as string;
    ObjectIdSchema.parse({ id });
    const survey = await surveyService.getSurveyById(id);

    res.json({
      success: true,
      data: survey,
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Get survey by public token (participant)
 * GET /api/surveys/token/:token
 */
export const getSurveyByToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.params.token as string;
    TokenParamSchema.parse({ token });
    const survey = await surveyService.getSurveyByToken(token);

    // Return survey without sensitive admin info
    res.json({
      success: true,
      data: {
        title: survey.title,
        token: survey.token,
        questions: survey.questions,
      },
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Update survey by ID (admin)
 * PUT /api/surveys/:id
 */
export const updateSurvey = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = req.params.id as string;
    ObjectIdSchema.parse({ id });
    const validatedData = UpdateSurveySchema.parse(req.body);
    const survey = await surveyService.updateSurvey(id, validatedData);

    res.json({
      success: true,
      data: survey,
      message: 'Survey updated successfully',
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete survey by ID (admin)
 * DELETE /api/surveys/:id
 */
export const deleteSurvey = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = req.params.id as string;
    ObjectIdSchema.parse({ id });
    await surveyService.deleteSurvey(id);

    res.json({
      success: true,
      message: 'Survey deleted successfully',
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
};
