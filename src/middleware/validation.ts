import { z } from 'zod';
import { QuestionType } from '../types';

// Textbox specifications schema
const TextboxSpecSchema = z.object({
  maxLength: z.number().int().positive().optional(),
});

// Multiple choice specifications schema
const MultipleChoiceSpecSchema = z.object({
  choices: z.array(z.string().min(1)).min(2, 'Must have at least 2 choices'),
});

// Likert specifications schema
const LikertSpecSchema = z.object({
  min: z.number().int(),
  max: z.number().int(),
  minLabel: z.string().optional(),
  maxLabel: z.string().optional(),
}).refine((data) => data.max > data.min, {
  message: 'max must be greater than min',
});

// Question schema with discriminated union based on type
const QuestionSchema = z.discriminatedUnion('type', [
  z.object({
    text: z.string().min(1, 'Question text is required'),
    type: z.literal(QuestionType.TEXTBOX),
    specifications: TextboxSpecSchema,
  }),
  z.object({
    text: z.string().min(1, 'Question text is required'),
    type: z.literal(QuestionType.MULTIPLE_CHOICE),
    specifications: MultipleChoiceSpecSchema,
  }),
  z.object({
    text: z.string().min(1, 'Question text is required'),
    type: z.literal(QuestionType.LIKERT),
    specifications: LikertSpecSchema,
  }),
]);

// Create survey request schema
export const CreateSurveySchema = z.object({
  title: z.string().min(1, 'Survey title is required').max(200),
  questions: z.array(QuestionSchema).min(1, 'At least one question is required'),
});

// Update survey request schema
export const UpdateSurveySchema = z.object({
  title: z.string().min(1).max(200).optional(),
  questions: z.array(QuestionSchema).min(1).optional(),
});

// Answer schema
const AnswerSchema = z.object({
  questionIndex: z.number().int().min(0),
  value: z.union([z.string(), z.number()]),
});

// Submit response request schema
export const SubmitResponseSchema = z.object({
  answers: z.array(AnswerSchema).min(1, 'At least one answer is required'),
});

// Token parameter schema
export const TokenParamSchema = z.object({
  token: z.string().length(5).regex(/^[A-Za-z0-9]{5}$/, 'Invalid token format'),
});

// MongoDB ObjectId schema
export const ObjectIdSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid ID format'),
});

// Export types
export type CreateSurveyInput = z.infer<typeof CreateSurveySchema>;
export type UpdateSurveyInput = z.infer<typeof UpdateSurveySchema>;
export type SubmitResponseInput = z.infer<typeof SubmitResponseSchema>;
