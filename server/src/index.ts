import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/database';
import { config } from './config/config';
import { logger } from './utils/logger';
import dashboardRoutes from './routes/dashboard.routes';
import authRoutes from './routes/auth.routes';
import apiDocsRoutes from './routes/api-docs.routes';
import templateRoutes from './routes/template.routes';
import componentRoutes from './routes/component.routes';

const app = express();

// Basic middleware
app.use(cors(config.cors));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/v1/dashboards', dashboardRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/templates', templateRoutes);
app.use('/api/v1/components', componentRoutes);
app.use('/api/docs', apiDocsRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Dashboard Builder API',
    version: '1.0.0',
    endpoints: {
      dashboards: '/api/v1/dashboards',
      auth: '/api/v1/auth',
      templates: '/api/v1/templates',
      components: '/api/v1/components',
      documentation: '/api/docs',
      health: '/health'
    }
  });
});

// Connect to database and seed system dashboards
connectDatabase().then(async () => {
  try {
    // Seed system dashboards
    const { seedSystemDashboards } = await import('./seeders/systemDashboards');
    await seedSystemDashboards();
  } catch (error) {
    logger.error('Failed to seed system dashboards:', error);
  }
});

const PORT = config.port;

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${config.nodeEnv}`);
});

export default app;