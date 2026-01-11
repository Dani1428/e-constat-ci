import express from 'express';
import { getAllRiskZones, getNearbyRisks } from '../controllers/riskController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = express.Router();

// Public or Protected routes
router.get('/', authenticateToken, getAllRiskZones);
router.get('/nearby', authenticateToken, getNearbyRisks);

export default router;
