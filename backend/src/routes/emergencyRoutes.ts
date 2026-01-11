import express from 'express';
import { getAllEmergencyContacts, getNearbyEmergencyContacts, getEmergencyContactsByCity } from '../controllers/emergencyController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = express.Router();

router.get('/emergency', authenticateToken, getAllEmergencyContacts);
router.get('/emergency/nearby', authenticateToken, getNearbyEmergencyContacts);
router.get('/emergency/city/:city', authenticateToken, getEmergencyContactsByCity);

export default router;
