import { Router } from 'express';
import {
    getAllInfractions,
    getInfractionById,
    getAllTrainingModules,
    getAllNews,
    getAllZones
} from '../controllers/contentController';

const router = Router();

// Public routes (no auth required for reading content)
router.get('/infractions', getAllInfractions);
router.get('/infractions/:id', getInfractionById);
router.get('/training', getAllTrainingModules);
router.get('/news', getAllNews);
router.get('/zones', getAllZones);

export default router;
