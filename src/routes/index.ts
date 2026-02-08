import { Router } from 'express';
import surveyRoutes from './surveyRoutes';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

// Mount survey routes
router.use('/surveys', surveyRoutes);

export default router;
