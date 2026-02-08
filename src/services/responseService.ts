import { Response, ResponseDocument } from '../models';
import { Survey, SurveyDocument } from '../models';
import { QuestionType, IAnswer, IQuestion, TextboxSpec, MultipleChoiceSpec, LikertSpec } from '../types';
import { ApiError } from '../middleware/errorHandler';
import { SubmitResponseInput } from '../middleware/validation';

/**
 * Validate a single answer against its question specification
 */
const validateAnswer = (answer: IAnswer, question: IQuestion): string | null => {
  const { type, specifications } = question;
  const { value } = answer;

  switch (type) {
    case QuestionType.TEXTBOX: {
      if (typeof value !== 'string') {
        return `Answer for question ${answer.questionIndex} must be a string`;
      }
      const spec = specifications as TextboxSpec;
      if (spec.maxLength && value.length > spec.maxLength) {
        return `Answer for question ${answer.questionIndex} exceeds maximum length of ${spec.maxLength}`;
      }
      break;
    }

    case QuestionType.MULTIPLE_CHOICE: {
      if (typeof value !== 'string') {
        return `Answer for question ${answer.questionIndex} must be a string`;
      }
      const spec = specifications as MultipleChoiceSpec;
      if (!spec.choices.includes(value)) {
        return `Answer for question ${answer.questionIndex} must be one of: ${spec.choices.join(', ')}`;
      }
      break;
    }

    case QuestionType.LIKERT: {
      if (typeof value !== 'number') {
        return `Answer for question ${answer.questionIndex} must be a number`;
      }
      const spec = specifications as LikertSpec;
      if (value < spec.min || value > spec.max) {
        return `Answer for question ${answer.questionIndex} must be between ${spec.min} and ${spec.max}`;
      }
      break;
    }

    default:
      return `Unknown question type for question ${answer.questionIndex}`;
  }

  return null;
};

/**
 * Validate all answers against survey questions
 */
const validateAnswers = (answers: IAnswer[], survey: SurveyDocument): void => {
  const errors: string[] = [];

  // Check for duplicate question indices
  const indices = answers.map((a) => a.questionIndex);
  const uniqueIndices = new Set(indices);
  if (indices.length !== uniqueIndices.size) {
    throw new ApiError(400, 'Duplicate answers for the same question are not allowed');
  }

  // Validate each answer
  for (const answer of answers) {
    // Check if question index is valid
    if (answer.questionIndex >= survey.questions.length) {
      errors.push(`Question index ${answer.questionIndex} is out of range`);
      continue;
    }

    const question = survey.questions[answer.questionIndex];
    const error = validateAnswer(answer, question);
    if (error) {
      errors.push(error);
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, `Validation errors: ${errors.join('; ')}`);
  }
};

/**
 * Submit a response for a survey
 */
export const submitResponse = async (
  token: string,
  data: SubmitResponseInput
): Promise<ResponseDocument> => {
  // Find survey by token
  const survey = await Survey.findOne({ token });
  if (!survey) {
    throw new ApiError(404, 'Survey not found');
  }

  // Validate answers
  validateAnswers(data.answers, survey);

  // Create and save response
  const response = new Response({
    surveyId: survey._id,
    answers: data.answers,
  });

  return await response.save();
};

/**
 * Get all responses for a survey (admin)
 */
export const getResponsesBySurveyId = async (
  surveyId: string
): Promise<ResponseDocument[]> => {
  // Verify survey exists
  const survey = await Survey.findById(surveyId);
  if (!survey) {
    throw new ApiError(404, 'Survey not found');
  }

  return await Response.find({ surveyId }).sort({ submittedAt: -1 });
};

/**
 * Get response count for a survey
 */
export const getResponseCount = async (surveyId: string): Promise<number> => {
  return await Response.countDocuments({ surveyId });
};
