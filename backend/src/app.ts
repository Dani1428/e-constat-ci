import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

const app = express();

// Security Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(morgan('dev'));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again after 15 minutes'
});
app.use('/api', limiter);

// Basic Route
app.get('/', (req, res) => {
    res.json({ message: 'Secure E-Constat API is running', version: '1.0.0' });
});

// Routes
import authRoutes from './routes/authRoutes';
import reportRoutes from './routes/reportRoutes';
import contentRoutes from './routes/contentRoutes';
import towingRoutes from './routes/towingRoutes';
import riskRoutes from './routes/riskRoutes';
import aiRoutes from './routes/aiRoutes';
import emergencyRoutes from './routes/emergencyRoutes';
import path from 'path';

// Static Files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/towing', towingRoutes);
app.use('/api/risks', riskRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api', emergencyRoutes);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint non trouvé' });
});

export default app;
