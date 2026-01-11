import express from 'express';
import { chatWithAi, analyzeImage } from '../controllers/aiController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = express.Router();

// Apply auth middleware to protect AI routes
router.use(authenticateToken);

router.post('/chat', chatWithAi);
router.post('/analyze', analyzeImage);

export default router;
