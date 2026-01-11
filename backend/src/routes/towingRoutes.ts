import express from 'express';
import { getTowingCompanies, getNearbyTowing } from '../controllers/towingController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = express.Router();

// Public or Protected routes
router.get('/', authenticateToken, getTowingCompanies);
router.get('/nearby', authenticateToken, getNearbyTowing);

export default router;
