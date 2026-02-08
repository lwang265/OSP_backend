import request from 'supertest';
import { app } from '../src/app';

const API_KEY = 'osp-admin-secret-key-2026';

const validSurvey = {
  title: 'Response Test Survey',
  questions: [
    {
      text: 'Rate this',
      type: 'LIKERT',
      specifications: { min: 1, max: 5 },
    },
    {
      text: 'Choose one',
      type: 'MULTIPLE_CHOICE',
      specifications: { choices: ['A', 'B', 'C'] },
    },
    {
      text: 'Comment',
      type: 'TEXTBOX',
      specifications: { maxLength: 100 },
    },
  ],
};

describe('Response API', () => {
  let surveyToken: string;
  let surveyId: string;

  beforeEach(async () => {
    // Create a survey for testing responses
    const res = await request(app)
      .post('/api/surveys')
      .set('X-API-Key', API_KEY)
      .send(validSurvey);

    surveyToken = res.body.data.token;
    surveyId = res.body.data._id;
  });

  describe('POST /api/surveys/token/:token/responses', () => {
    it('should submit a valid response', async () => {
      const res = await request(app)
        .post(`/api/surveys/token/${surveyToken}/responses`)
        .send({
          answers: [
            { questionIndex: 0, value: 4 },
            { questionIndex: 1, value: 'B' },
            { questionIndex: 2, value: 'Great!' },
          ],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.answers).toHaveLength(3);
    });

    it('should reject invalid LIKERT value (out of range)', async () => {
      const res = await request(app)
        .post(`/api/surveys/token/${surveyToken}/responses`)
        .send({
          answers: [
            { questionIndex: 0, value: 10 }, // out of range
          ],
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject invalid MULTIPLE_CHOICE value', async () => {
      const res = await request(app)
        .post(`/api/surveys/token/${surveyToken}/responses`)
        .send({
          answers: [
            { questionIndex: 1, value: 'X' }, // not in choices
          ],
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject TEXTBOX value exceeding maxLength', async () => {
      const res = await request(app)
        .post(`/api/surveys/token/${surveyToken}/responses`)
        .send({
          answers: [
            { questionIndex: 2, value: 'x'.repeat(200) }, // exceeds 100
          ],
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject duplicate question indices', async () => {
      const res = await request(app)
        .post(`/api/surveys/token/${surveyToken}/responses`)
        .send({
          answers: [
            { questionIndex: 0, value: 3 },
            { questionIndex: 0, value: 4 }, // duplicate
          ],
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 404 for non-existent survey token', async () => {
      const res = await request(app)
        .post('/api/surveys/token/zzzzz/responses')
        .send({
          answers: [{ questionIndex: 0, value: 3 }],
        });

      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/surveys/:id/responses', () => {
    it('should return all responses for a survey', async () => {
      // Submit some responses
      await request(app)
        .post(`/api/surveys/token/${surveyToken}/responses`)
        .send({ answers: [{ questionIndex: 0, value: 3 }] });

      await request(app)
        .post(`/api/surveys/token/${surveyToken}/responses`)
        .send({ answers: [{ questionIndex: 0, value: 5 }] });

      const res = await request(app)
        .get(`/api/surveys/${surveyId}/responses`)
        .set('X-API-Key', API_KEY);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.count).toBe(2);
      expect(res.body.data.responses).toHaveLength(2);
    });

    it('should require admin authentication', async () => {
      const res = await request(app)
        .get(`/api/surveys/${surveyId}/responses`);

      expect(res.status).toBe(401);
    });
  });
});
