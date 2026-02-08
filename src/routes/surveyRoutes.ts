import { Router } from 'express';
import { surveyController, responseController, insightController } from '../controllers';
import { adminAuth } from '../middleware';

const router = Router();

// ==================== Public Routes (Participant) ====================

// Get survey by public token
router.get('/token/:token', surveyController.getSurveyByToken);

// Submit response for a survey
router.post('/token/:token/responses', responseController.submitResponse);

// ==================== Admin Routes (Protected) ====================

// Create a new survey
router.post('/', adminAuth, surveyController.createSurvey);

// Get all surveys
router.get('/', adminAuth, surveyController.getAllSurveys);

// Get survey by ID
router.get('/:id', adminAuth, surveyController.getSurveyById);

// Update survey by ID
router.put('/:id', adminAuth, surveyController.updateSurvey);

// Delete survey by ID
router.delete('/:id', adminAuth, surveyController.deleteSurvey);

// Get all responses for a survey
router.get('/:id/responses', adminAuth, responseController.getResponses);

// Trigger AI insights generation
router.post('/:id/insights', adminAuth, insightController.generateInsights);

// Get AI insights for a survey
router.get('/:id/insights', adminAuth, insightController.getInsights);

export default router;
