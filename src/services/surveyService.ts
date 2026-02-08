import { Survey, SurveyDocument } from '../models';
import { generateToken } from '../utils';
import { CreateSurveyInput, UpdateSurveyInput } from '../middleware/validation';
import { ApiError } from '../middleware/errorHandler';

/**
 * Create a new survey
 */
export const createSurvey = async (data: CreateSurveyInput): Promise<SurveyDocument> => {
  // Generate unique token with retry logic
  let token = generateToken();
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    const existing = await Survey.findOne({ token });
    if (!existing) break;
    token = generateToken();
    attempts++;
  }

  if (attempts >= maxAttempts) {
    throw new ApiError(500, 'Failed to generate unique token');
  }

  const survey = new Survey({
    title: data.title,
    token,
    questions: data.questions,
  });

  return await survey.save();
};

/**
 * Get all surveys (admin)
 */
export const getAllSurveys = async (): Promise<SurveyDocument[]> => {
  return await Survey.find().sort({ createdAt: -1 });
};

/**
 * Get survey by ID (admin)
 */
export const getSurveyById = async (id: string): Promise<SurveyDocument> => {
  const survey = await Survey.findById(id);
  if (!survey) {
    throw new ApiError(404, 'Survey not found');
  }
  return survey;
};

/**
 * Get survey by public token (participant)
 */
export const getSurveyByToken = async (token: string): Promise<SurveyDocument> => {
  const survey = await Survey.findOne({ token });
  if (!survey) {
    throw new ApiError(404, 'Survey not found');
  }
  return survey;
};

/**
 * Update survey by ID (admin)
 */
export const updateSurvey = async (
  id: string,
  data: UpdateSurveyInput
): Promise<SurveyDocument> => {
  const survey = await Survey.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  );

  if (!survey) {
    throw new ApiError(404, 'Survey not found');
  }

  return survey;
};

/**
 * Delete survey by ID (admin)
 */
export const deleteSurvey = async (id: string): Promise<void> => {
  const survey = await Survey.findByIdAndDelete(id);
  if (!survey) {
    throw new ApiError(404, 'Survey not found');
  }
};
