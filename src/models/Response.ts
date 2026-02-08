import mongoose, { Schema, Document } from 'mongoose';
import { IAnswer } from '../types';

// Answer subdocument schema
const AnswerSchema = new Schema<IAnswer>(
  {
    questionIndex: {
      type: Number,
      required: true,
      min: 0,
    },
    value: {
      type: Schema.Types.Mixed,
      required: true,
    },
  },
  { _id: false }
);

// Response document interface
export interface ResponseDocument extends Document {
  surveyId: mongoose.Types.ObjectId;
  answers: IAnswer[];
  submittedAt: Date;
}

// Response schema
const ResponseSchema = new Schema<ResponseDocument>(
  {
    surveyId: {
      type: Schema.Types.ObjectId,
      ref: 'Survey',
      required: true,
      index: true,
    },
    answers: {
      type: [AnswerSchema],
      required: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

// Index for efficient response queries by survey
ResponseSchema.index({ surveyId: 1, submittedAt: -1 });

export const Response = mongoose.model<ResponseDocument>('Response', ResponseSchema);
