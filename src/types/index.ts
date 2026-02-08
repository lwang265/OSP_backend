// Question types enum
export enum QuestionType {
  TEXTBOX = 'TEXTBOX',
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  LIKERT = 'LIKERT',
}

// Textbox specifications
export interface TextboxSpec {
  maxLength?: number;
}

// Multiple choice specifications
export interface MultipleChoiceSpec {
  choices: string[];
}

// Likert scale specifications
export interface LikertSpec {
  min: number;
  max: number;
  minLabel?: string;
  maxLabel?: string;
}

// Union type for question specifications
export type QuestionSpecifications = TextboxSpec | MultipleChoiceSpec | LikertSpec;

// Question interface
export interface IQuestion {
  text: string;
  type: QuestionType;
  specifications: QuestionSpecifications;
}

// Survey interface
export interface ISurvey {
  _id?: string;
  title: string;
  token: string;
  questions: IQuestion[];
  createdAt?: Date;
  updatedAt?: Date;
}

// Answer interface
export interface IAnswer {
  questionIndex: number;
  value: string | number;
}

// Response interface
export interface IResponse {
  _id?: string;
  surveyId: string;
  answers: IAnswer[];
  submittedAt?: Date;
}

// AI Insight interface
export interface IInsight {
  _id?: string;
  surveyId: string;
  content: string;
  generatedAt?: Date;
}

// API Response wrapper
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
