import request from 'supertest';
import { app } from '../src/app';
import { Survey } from '../src/models';

const API_KEY = 'osp-admin-secret-key-2026';

const validSurvey = {
  title: 'Test Survey',
  questions: [
    {
      text: 'Rate this course',
      type: 'LIKERT',
      specifications: {
        min: 1,
        max: 5,
        minLabel: 'Poor',
        maxLabel: 'Excellent',
      },
    },
    {
      text: 'Select your favorite topic',
      type: 'MULTIPLE_CHOICE',
      specifications: {
        choices: ['Topic A', 'Topic B', 'Topic C'],
      },
    },
    {
      text: 'Any comments?',
      type: 'TEXTBOX',
      specifications: {
        maxLength: 200,
      },
    },
  ],
};

describe('Survey API', () => {
  describe('POST /api/surveys', () => {
    it('should create a survey with valid data', async () => {
      const res = await request(app)
        .post('/api/surveys')
        .set('X-API-Key', API_KEY)
        .send(validSurvey);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe(validSurvey.title);
      expect(res.body.data.token).toHaveLength(5);
      expect(res.body.data.questions).toHaveLength(3);
    });

    it('should return 401 without API key', async () => {
      const res = await request(app)
        .post('/api/surveys')
        .send(validSurvey);

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should return 403 with invalid API key', async () => {
      const res = await request(app)
        .post('/api/surveys')
        .set('X-API-Key', 'wrong-key')
        .send(validSurvey);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should return 400 for empty questions array', async () => {
      const res = await request(app)
        .post('/api/surveys')
        .set('X-API-Key', API_KEY)
        .send({ title: 'Test', questions: [] });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/surveys', () => {
    it('should return all surveys', async () => {
      // Create a survey first
      await request(app)
        .post('/api/surveys')
        .set('X-API-Key', API_KEY)
        .send(validSurvey);

      const res = await request(app)
        .get('/api/surveys')
        .set('X-API-Key', API_KEY);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/surveys/:id', () => {
    it('should return a survey by ID', async () => {
      const createRes = await request(app)
        .post('/api/surveys')
        .set('X-API-Key', API_KEY)
        .send(validSurvey);

      const surveyId = createRes.body.data._id;

      const res = await request(app)
        .get(`/api/surveys/${surveyId}`)
        .set('X-API-Key', API_KEY);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBe(surveyId);
    });

    it('should return 404 for non-existent survey', async () => {
      const res = await request(app)
        .get('/api/surveys/507f1f77bcf86cd799439011')
        .set('X-API-Key', API_KEY);

      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/surveys/token/:token', () => {
    it('should return a survey by token (public)', async () => {
      const createRes = await request(app)
        .post('/api/surveys')
        .set('X-API-Key', API_KEY)
        .send(validSurvey);

      const token = createRes.body.data.token;

      const res = await request(app)
        .get(`/api/surveys/token/${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBe(token);
    });

    it('should return 404 for invalid token', async () => {
      const res = await request(app)
        .get('/api/surveys/token/xxxxx');

      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/surveys/:id', () => {
    it('should update a survey', async () => {
      const createRes = await request(app)
        .post('/api/surveys')
        .set('X-API-Key', API_KEY)
        .send(validSurvey);

      const surveyId = createRes.body.data._id;

      const res = await request(app)
        .put(`/api/surveys/${surveyId}`)
        .set('X-API-Key', API_KEY)
        .send({ title: 'Updated Title' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Updated Title');
    });
  });

  describe('DELETE /api/surveys/:id', () => {
    it('should delete a survey', async () => {
      const createRes = await request(app)
        .post('/api/surveys')
        .set('X-API-Key', API_KEY)
        .send(validSurvey);

      const surveyId = createRes.body.data._id;

      const res = await request(app)
        .delete(`/api/surveys/${surveyId}`)
        .set('X-API-Key', API_KEY);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify deletion
      const survey = await Survey.findById(surveyId);
      expect(survey).toBeNull();
    });
  });
});
