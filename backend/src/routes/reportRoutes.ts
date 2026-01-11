import { Router } from 'express';
import { authenticateToken } from '../middlewares/authMiddleware';
import { createReport, getMyReports, addVehicle, addWitness, getDashboardStats, getZoneStats } from '../controllers/reportController';
import multer from 'multer';
import path from 'path';

const router = Router();

// Multer Config for File Uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Routes
router.use(authenticateToken); // Protect all report routes

router.post('/', createReport);
router.get('/', getMyReports);
router.post('/vehicle', addVehicle);
router.post('/witness', addWitness);
router.get('/stats', getDashboardStats);
router.get('/zones', getZoneStats);

// Simple Media Upload Endpoint
router.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "Aucun fichier" });
    res.json({
        url: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
        mimetype: req.file.mimetype
    });
});

export default router;
