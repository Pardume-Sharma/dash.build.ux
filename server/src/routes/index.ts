import { Express, Request, Response } from 'express';
import { config } from '../config/config';
import dashboardRoutes from './dashboard.routes';
import componentRoutes from './component.routes';
import templateRoutes from './template.routes';

export const setupRoutes = (app: Express): void => {
  
  // API routes with /api/v1 prefix
  app.use(`${config.api.prefix}/dashboards`, dashboardRoutes);
  app.use(`${config.api.prefix}/components`, componentRoutes);
  app.use(`${config.api.prefix}/templates`, templateRoutes);
  
  // Also mount routes at /api for backward compatibility
  app.use('/api/dashboards', dashboardRoutes);
  app.use('/api/components', componentRoutes);
  app.use('/api/templates', templateRoutes);
  
  // Root endpoint
  app.get('/', (req: Request, res: Response) => {
    res.json({
      message: 'Dashboard Builder API',
      version: '1.0.0',
      endpoints: {
        dashboards: `${config.api.prefix}/dashboards`,
        components: `${config.api.prefix}/components`,
        templates: `${config.api.prefix}/templates`,
      },
    });
  });
  
  // 404 handler - must be last
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: {
        message: 'Route not found',
        path: req.originalUrl,
      },
    });
  });
};
