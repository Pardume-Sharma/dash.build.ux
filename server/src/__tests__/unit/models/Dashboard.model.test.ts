import { Dashboard } from '../../../models/Dashboard.model';
import { connectDatabase, disconnectDatabase } from '../../../config/database';

describe('Dashboard Model', () => {
  beforeAll(async () => {
    await connectDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  beforeEach(async () => {
    await Dashboard.deleteMany({});
  });

  describe('Schema Validation', () => {
    it('should create a dashboard with required fields', async () => {
      const dashboardData = {
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        createdBy: 'user123'
      };

      const dashboard = new Dashboard(dashboardData);
      const savedDashboard = await dashboard.save();

      expect(savedDashboard.slug).toBe('test-dashboard');
      expect(savedDashboard.name).toBe('Test Dashboard');
      expect(savedDashboard.createdBy).toBe('user123');
      expect(savedDashboard.visibility).toBe('private'); // default value
      expect(savedDashboard.version).toBe(1); // default value
    });

    it('should enforce unique slug constraint', async () => {
      const dashboardData = {
        slug: 'duplicate-slug',
        name: 'First Dashboard',
        createdBy: 'user123'
      };

      await Dashboard.create(dashboardData);

      const duplicateDashboard = new Dashboard({
        ...dashboardData,
        name: 'Second Dashboard'
      });

      await expect(duplicateDashboard.save()).rejects.toThrow();
    });

    it('should validate visibility enum values', async () => {
      const dashboardData = {
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        createdBy: 'user123',
        visibility: 'invalid-visibility' as any
      };

      const dashboard = new Dashboard(dashboardData);
      await expect(dashboard.save()).rejects.toThrow();
    });

    it('should trim and lowercase slug', async () => {
      const dashboardData = {
        slug: '  TEST-DASHBOARD  ',
        name: 'Test Dashboard',
        createdBy: 'user123'
      };

      const dashboard = await Dashboard.create(dashboardData);
      expect(dashboard.slug).toBe('test-dashboard');
    });

    it('should set default theme settings', async () => {
      const dashboardData = {
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        createdBy: 'user123'
      };

      const dashboard = await Dashboard.create(dashboardData);
      expect(dashboard.theme).toBeDefined();
      expect(dashboard.theme.mode).toBe('light');
      expect(dashboard.theme.primaryColor).toBe('#3b82f6');
    });

    it('should validate export permissions', async () => {
      const dashboardData = {
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        createdBy: 'user123',
        exportPermissions: {
          allowPDF: false,
          allowPNG: true,
          allowCSV: false
        }
      };

      const dashboard = await Dashboard.create(dashboardData);
      expect(dashboard.exportPermissions.allowPDF).toBe(false);
      expect(dashboard.exportPermissions.allowPNG).toBe(true);
      expect(dashboard.exportPermissions.allowCSV).toBe(false);
    });
  });

  describe('Virtual Fields', () => {
    it('should populate components virtual field', async () => {
      const dashboard = await Dashboard.create({
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        createdBy: 'user123'
      });

      const populatedDashboard = await Dashboard.findById(dashboard._id).populate('components');
      expect(populatedDashboard?.components).toBeDefined();
    });
  });

  describe('Collaborators', () => {
    it('should add collaborators with default role', async () => {
      const dashboardData = {
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        createdBy: 'user123',
        collaborators: [
          { userId: 'user456' },
          { userId: 'user789', role: 'editor' }
        ]
      };

      const dashboard = await Dashboard.create(dashboardData);
      expect(dashboard.collaborators).toHaveLength(2);
      expect(dashboard.collaborators[0].role).toBe('viewer'); // default
      expect(dashboard.collaborators[1].role).toBe('editor');
    });

    it('should validate collaborator roles', async () => {
      const dashboardData = {
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        createdBy: 'user123',
        collaborators: [
          { userId: 'user456', role: 'invalid-role' as any }
        ]
      };

      await expect(Dashboard.create(dashboardData)).rejects.toThrow();
    });
  });

  describe('Responsive Breakpoints', () => {
    it('should store responsive breakpoint configurations', async () => {
      const dashboardData = {
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        createdBy: 'user123',
        responsiveBreakpoints: [
          {
            breakpoint: 'desktop',
            cols: 12,
            layouts: [{ i: 'comp1', x: 0, y: 0, w: 6, h: 4 }]
          },
          {
            breakpoint: 'tablet',
            cols: 8,
            layouts: [{ i: 'comp1', x: 0, y: 0, w: 8, h: 4 }]
          }
        ]
      };

      const dashboard = await Dashboard.create(dashboardData);
      expect(dashboard.responsiveBreakpoints).toHaveLength(2);
      expect(dashboard.responsiveBreakpoints[0].breakpoint).toBe('desktop');
      expect(dashboard.responsiveBreakpoints[0].cols).toBe(12);
    });

    it('should validate breakpoint enum values', async () => {
      const dashboardData = {
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        createdBy: 'user123',
        responsiveBreakpoints: [
          {
            breakpoint: 'invalid-breakpoint' as any,
            cols: 12,
            layouts: []
          }
        ]
      };

      await expect(Dashboard.create(dashboardData)).rejects.toThrow();
    });
  });

  describe('Indexes', () => {
    it('should have proper indexes for performance', async () => {
      const indexes = await Dashboard.collection.getIndexes();
      
      // Check that required indexes exist
      const indexNames = Object.keys(indexes);
      expect(indexNames).toContain('slug_1');
      expect(indexNames).toContain('createdBy_1_createdAt_-1');
    });
  });
});