import mongoose, { Schema, Document } from 'mongoose';

// Insight document interface
export interface InsightDocument extends Document {
  surveyId: mongoose.Types.ObjectId;
  content: string;
  generatedAt: Date;
}

// Insight schema
const InsightSchema = new Schema<InsightDocument>(
  {
    surveyId: {
      type: Schema.Types.ObjectId,
      ref: 'Survey',
      required: true,
      unique: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

export const Insight = mongoose.model<InsightDocument>('Insight', InsightSchema);
