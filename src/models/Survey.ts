import mongoose, { Schema, Document } from 'mongoose';
import { QuestionType, IQuestion } from '../types';
import { generateToken } from '../utils';

// Question subdocument schema
const QuestionSchema = new Schema<IQuestion>(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(QuestionType),
      required: true,
    },
    specifications: {
      type: Schema.Types.Mixed,
      required: true,
    },
  },
  { _id: false }
);

// Survey document interface
export interface SurveyDocument extends Document {
  title: string;
  token: string;
  questions: IQuestion[];
  createdAt: Date;
  updatedAt: Date;
}

// Survey schema
const SurveySchema = new Schema<SurveyDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
      length: 5,
      default: generateToken,
    },
    questions: {
      type: [QuestionSchema],
      required: true,
      validate: {
        validator: (v: IQuestion[]) => v.length > 0,
        message: 'Survey must have at least one question',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index for createdAt (token index is already created by unique: true)
SurveySchema.index({ createdAt: -1 });

export const Survey = mongoose.model<SurveyDocument>('Survey', SurveySchema);
