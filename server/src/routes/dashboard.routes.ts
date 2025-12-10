import { Router } from 'express';
import { Dashboard } from '../models/Dashboard.model';
import { authenticate, requirePermission } from '../middleware/auth';
import { dashboardController } from '../controllers/dashboard.controller';
import { componentController } from '../controllers/component.controller';

const router = Router();

// POST /api/v1/dashboards - Create a new dashboard
router.post('/', authenticate, requirePermission('dashboards:write'), dashboardController.create);

// GET /api/v1/dashboards/system - Get system dashboards (must come before /:slug)
router.get('/system', async (req, res) => {
  try {
    const systemDashboards = await Dashboard.find({ 
      isSystemDashboard: true,
      visibility: 'public'
    })
    .select('slug name description tags theme thumbnail createdAt updatedAt')
    .sort({ createdAt: -1 })
    .lean();

    res.json({
      success: true,
      data: systemDashboards
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch system dashboards' }
    });
  }
});

// GET /api/v1/dashboards/landing - Get dashboards for landing page (must come before /:slug)
router.get('/landing', async (req, res) => {
  try {
    const [systemDashboards, recentDashboards] = await Promise.all([
      Dashboard.find({ 
        isSystemDashboard: true,
        visibility: 'public'
      })
      .select('slug name description tags theme thumbnail')
      .limit(3)
      .lean(),
      
      Dashboard.find({ 
        isSystemDashboard: false,
        visibility: 'public'
      })
      .select('slug name description tags theme thumbnail createdAt')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean()
    ]);

    res.json({
      success: true,
      data: {
        system: systemDashboards,
        recent: recentDashboards
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch landing page data' }
    });
  }
});

// GET /api/v1/dashboards - Get all dashboards for the authenticated user
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user!._id;
    const dashboards = await Dashboard.find({ 
      isSystemDashboard: { $ne: true },
      createdBy: userId.toString()
    })
      .select('slug name description tags theme thumbnail createdAt updatedAt')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: dashboards
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: 'Failed to fetch dashboards' }
    });
  }
});

// GET /api/v1/dashboards/:slug - Get dashboard by slug with full component data (optimized)
router.get('/:slug', authenticate, dashboardController.getBySlug);

// GET /api/v1/dashboards/:slug/full - Alternative endpoint name for clarity
router.get('/:slug/full', dashboardController.getBySlug);

// PUT /api/v1/dashboards/:slug - Update dashboard
router.put('/:slug', authenticate, requirePermission('dashboards:write'), dashboardController.update);

// PATCH /api/v1/dashboards/:slug - Update dashboard (alternative method)
router.patch('/:slug', authenticate, requirePermission('dashboards:write'), dashboardController.update);

// DELETE /api/v1/dashboards/:slug - Delete dashboard
router.delete('/:slug', authenticate, requirePermission('dashboards:write'), dashboardController.delete);

// POST /api/v1/dashboards/:slug/verify-password - Verify dashboard password
router.post('/:slug/verify-password', dashboardController.verifyPassword);

// POST /api/v1/dashboards/:slug/components - Create a new component in dashboard
router.post('/:slug/components', authenticate, requirePermission('dashboards:write'), componentController.create);

export default router;