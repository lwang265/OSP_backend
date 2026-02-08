import axios from 'axios';
import { config } from '../config';
import { Survey, Response, Insight, InsightDocument } from '../models';
import { QuestionType, IQuestion, MultipleChoiceSpec, LikertSpec } from '../types';
import { ApiError } from '../middleware/errorHandler';

/**
 * Build a summary of survey responses for AI analysis
 */
const buildResponseSummary = async (surveyId: string): Promise<string> => {
  const survey = await Survey.findById(surveyId);
  if (!survey) {
    throw new ApiError(404, 'Survey not found');
  }

  const responses = await Response.find({ surveyId });
  if (responses.length === 0) {
    throw new ApiError(400, 'No responses available for analysis');
  }

  let summary = `Survey: "${survey.title}"\n`;
  summary += `Total Responses: ${responses.length}\n\n`;

  // Analyze each question
  survey.questions.forEach((question: IQuestion, qIndex: number) => {
    summary += `Question ${qIndex + 1}: ${question.text}\n`;
    summary += `Type: ${question.type}\n`;

    // Collect all answers for this question
    const answersForQuestion = responses
      .map((r) => r.answers.find((a) => a.questionIndex === qIndex))
      .filter((a) => a !== undefined);

    switch (question.type) {
      case QuestionType.TEXTBOX: {
        summary += `Text Responses (${answersForQuestion.length}):\n`;
        answersForQuestion.forEach((a, i) => {
          summary += `  - "${a!.value}"\n`;
        });
        break;
      }

      case QuestionType.MULTIPLE_CHOICE: {
        const spec = question.specifications as MultipleChoiceSpec;
        const counts: Record<string, number> = {};
        spec.choices.forEach((c) => (counts[c] = 0));
        answersForQuestion.forEach((a) => {
          if (typeof a!.value === 'string' && counts[a!.value] !== undefined) {
            counts[a!.value]++;
          }
        });
        summary += `Choice Distribution:\n`;
        Object.entries(counts).forEach(([choice, count]) => {
          const percentage = ((count / answersForQuestion.length) * 100).toFixed(1);
          summary += `  - ${choice}: ${count} (${percentage}%)\n`;
        });
        break;
      }

      case QuestionType.LIKERT: {
        const spec = question.specifications as LikertSpec;
        const values = answersForQuestion
          .map((a) => a!.value as number)
          .filter((v) => typeof v === 'number');

        if (values.length > 0) {
          const avg = values.reduce((a, b) => a + b, 0) / values.length;
          const min = Math.min(...values);
          const max = Math.max(...values);

          summary += `Scale: ${spec.min} (${spec.minLabel || 'Low'}) to ${spec.max} (${spec.maxLabel || 'High'})\n`;
          summary += `  - Average: ${avg.toFixed(2)}\n`;
          summary += `  - Range: ${min} - ${max}\n`;

          // Distribution
          const distribution: Record<number, number> = {};
          for (let i = spec.min; i <= spec.max; i++) {
            distribution[i] = values.filter((v) => v === i).length;
          }
          summary += `  - Distribution: `;
          summary += Object.entries(distribution)
            .map(([val, count]) => `${val}:${count}`)
            .join(', ');
          summary += '\n';
        }
        break;
      }
    }
    summary += '\n';
  });

  return summary;
};

/**
 * Generate AI insights using Qwen API
 */
export const generateInsights = async (surveyId: string): Promise<InsightDocument> => {
  // Build response summary
  const responseSummary = await buildResponseSummary(surveyId);

  // Prepare the prompt for Qwen
  const systemPrompt = `You are a professional survey analyst. Analyze the following survey data and provide actionable insights. Your analysis should:
1. Identify key patterns and trends in the responses
2. Highlight notable findings (both positive and areas for improvement)
3. Provide specific, actionable recommendations
4. Be concise but comprehensive (200-250 words)

Format your response as a clear, professional analysis that would be useful for decision-making.`;

  const userPrompt = `Please analyze the following survey data and provide insights:\n\n${responseSummary}`;

  // Call Qwen API
  try {
    const response = await axios.post(
      `${config.dashscopeBaseUrl}/chat/completions`,
      {
        model: 'qwen-plus',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 500,
        temperature: 0.7,
      },
      {
        headers: {
          'Authorization': `Bearer ${config.dashscopeApiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const insightContent = response.data.choices[0].message.content;

    // Save or update insight
    const insight = await Insight.findOneAndUpdate(
      { surveyId },
      {
        surveyId,
        content: insightContent,
        generatedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    return insight;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Qwen API error:', error.response?.data || error.message);
      throw new ApiError(500, 'Failed to generate AI insights. Please check API configuration.');
    }
    throw error;
  }
};

/**
 * Get existing insights for a survey
 */
export const getInsights = async (surveyId: string): Promise<InsightDocument | null> => {
  // Verify survey exists
  const survey = await Survey.findById(surveyId);
  if (!survey) {
    throw new ApiError(404, 'Survey not found');
  }

  return await Insight.findOne({ surveyId });
};
