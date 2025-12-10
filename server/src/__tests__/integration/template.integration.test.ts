import request from 'supertest';
import app from '../../index';
import { Template } from '../../models/Template.model';
import { Dashboard } from '../../models/Dashboard.model';

describe('Template Integration Tests', () => {
  beforeEach(async () => {
    // Clean up before each test
    await Template.deleteMany({});
    await Dashboard.deleteMany({});
  });

  describe('GET /api/v1/templates', () => {
    it('should return empty array when no templates exist', async () => {
      const response = await request(app)
        .get('/api/v1/templates')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
    });

    it('should return templates with pagination', async () => {
      // Create test templates
      const templates = [];
      for (let i = 1; i <= 15; i++) {
        templates.push({
          templateId: `template-${i}`,
          name: `Template ${i}`,
          description: `Description for template ${i}`,
          category: 'analytics',
          components: [],
          thumbnail: `https://example.com/thumb${i}.jpg`,
          tags: ['test'],
          downloads: i * 10,
          rating: 4.5,
          isPublic: true,
          createdBy: 'system'
        });
      }
      await Template.insertMany(templates);

      const response = await request(app)
        .get('/api/v1/templates?page=1&limit=10')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(10);
      expect(response.body.pagination.total).toBe(15);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.pages).toBe(2);
    });

    it('should filter templates by category', async () => {
      await Template.create([
        {
          templateId: 'analytics-1',
          name: 'Analytics Template',
          category: 'analytics',
          dashboardConfig: {},
          components: [],
          createdBy: 'system'
        },
        {
          templateId: 'sales-1',
          name: 'Sales Template',
          category: 'sales',
          dashboardConfig: {},
          components: [],
          createdBy: 'system'
        }
      ]);

      const response = await request(app)
        .get('/api/v1/templates?category=analytics')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].category).toBe('analytics');
    });

    it('should sort templates by downloads', async () => {
      await Template.create([
        {
          templateId: 'low-downloads',
          name: 'Low Downloads',
          category: 'analytics',
          dashboardConfig: {},
          components: [],
          downloads: 5,
          createdBy: 'system'
        },
        {
          templateId: 'high-downloads',
          name: 'High Downloads',
          category: 'analytics',
          dashboardConfig: {},
          components: [],
          downloads: 100,
          createdBy: 'system'
        }
      ]);

      const response = await request(app)
        .get('/api/v1/templates?sort=-downloads')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data[0].downloads).toBe(100);
      expect(response.body.data[1].downloads).toBe(5);
    });
  });

  describe('GET /api/v1/templates/:templateId', () => {
    it('should return template by ID', async () => {
      const template = await Template.create({
        templateId: 'test-template',
        name: 'Test Template',
        description: 'A test template',
        category: 'analytics',
        dashboardConfig: {},
        components: [
          {
            componentId: 'comp1',
            type: 'metric-card',
            name: 'Test Metric',
            position: { x: 0, y: 0, w: 4, h: 3 },
            config: {},
            dataSource: { type: 'manual' },
            fieldSchema: [],
            styling: {}
          }
        ],
        createdBy: 'system'
      });

      const response = await request(app)
        .get(`/api/v1/templates/${template.templateId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.templateId).toBe('test-template');
      expect(response.body.data.components).toHaveLength(1);
    });

    it('should return 404 for non-existent template', async () => {
      const response = await request(app)
        .get('/api/v1/templates/non-existent')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('not found');
    });
  });

  describe('POST /api/v1/templates/:templateId/install', () => {
    it('should install template as new dashboard', async () => {
      const template = await Template.create({
        templateId: 'installable-template',
        name: 'Installable Template',
        description: 'A template to install',
        category: 'analytics',
        dashboardConfig: {},
        components: [
          {
            componentId: 'comp1',
            type: 'metric-card',
            name: 'Revenue',
            position: { x: 0, y: 0, w: 4, h: 3 },
            config: { title: 'Total Revenue' },
            dataSource: { type: 'manual' },
            fieldSchema: [
              { name: 'value', type: 'number', required: true }
            ],
            styling: {}
          }
        ],
        createdBy: 'system'
      });

      const installData = {
        dashboardName: 'My Revenue Dashboard',
        dashboardSlug: 'my-revenue-dashboard'
      };

      const response = await request(app)
        .post(`/api/v1/templates/${template.templateId}/install`)
        .send(installData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('My Revenue Dashboard');
      expect(response.body.data.slug).toBe('my-revenue-dashboard');

      // Verify dashboard was created
      const dashboard = await Dashboard.findOne({ slug: 'my-revenue-dashboard' }).populate('components');
      expect(dashboard).toBeTruthy();

      // Verify template downloads incremented
      const updatedTemplate = await Template.findOne({ templateId: 'installable-template' });
      expect(updatedTemplate?.downloads).toBe(1);
    });

    it('should handle duplicate dashboard slug', async () => {
      const template = await Template.create({
        templateId: 'duplicate-test',
        name: 'Duplicate Test',
        category: 'analytics',
        dashboardConfig: {},
        components: [],
        createdBy: 'system'
      });

      // Create existing dashboard
      await Dashboard.create({
        slug: 'existing-dashboard',
        name: 'Existing Dashboard',
        visibility: 'private',
        createdBy: 'user1'
      });

      const installData = {
        dashboardName: 'New Dashboard',
        dashboardSlug: 'existing-dashboard'
      };

      const response = await request(app)
        .post(`/api/v1/templates/${template.templateId}/install`)
        .send(installData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('already exists');
    });

    it('should return 404 for non-existent template', async () => {
      const installData = {
        dashboardName: 'Test Dashboard',
        dashboardSlug: 'test-dashboard'
      };

      const response = await request(app)
        .post('/api/v1/templates/non-existent/install')
        .send(installData)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it('should validate required fields', async () => {
      const template = await Template.create({
        templateId: 'validation-test',
        name: 'Validation Test',
        category: 'analytics',
        dashboardConfig: {},
        components: [],
        createdBy: 'system'
      });

      const response = await request(app)
        .post(`/api/v1/templates/${template.templateId}/install`)
        .send({}) // Missing required fields
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Template Categories', () => {
    it('should return available categories', async () => {
      await Template.create([
        {
          templateId: 'analytics-template',
          name: 'Analytics',
          category: 'analytics',
          dashboardConfig: {},
          components: [],
          createdBy: 'system'
        },
        {
          templateId: 'sales-template',
          name: 'Sales',
          category: 'sales',
          dashboardConfig: {},
          components: [],
          createdBy: 'system'
        },
        {
          templateId: 'marketing-template',
          name: 'Marketing',
          category: 'marketing',
          dashboardConfig: {},
          components: [],
          createdBy: 'system'
        }
      ]);

      const response = await request(app)
        .get('/api/v1/templates/categories')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toContain('analytics');
      expect(response.body.data).toContain('sales');
      expect(response.body.data).toContain('marketing');
    });
  });

  describe('Template Search', () => {
    beforeEach(async () => {
      await Template.create([
        {
          templateId: 'sales-dashboard',
          name: 'Sales Dashboard',
          description: 'Track your sales performance',
          category: 'sales',
          dashboardConfig: {},
          tags: ['sales', 'revenue', 'performance'],
          components: [],
          createdBy: 'system'
        },
        {
          templateId: 'marketing-analytics',
          name: 'Marketing Analytics',
          description: 'Analyze marketing campaigns',
          category: 'marketing',
          dashboardConfig: {},
          tags: ['marketing', 'campaigns', 'analytics'],
          components: [],
          createdBy: 'system'
        }
      ]);
    });

    it('should search templates by name', async () => {
      const response = await request(app)
        .get('/api/v1/templates?search=sales')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].name).toContain('Sales');
    });

    it('should search templates by description', async () => {
      const response = await request(app)
        .get('/api/v1/templates?search=campaigns')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].description).toContain('campaigns');
    });

    it('should search templates by tags', async () => {
      const response = await request(app)
        .get('/api/v1/templates?search=analytics')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].tags).toContain('analytics');
    });
  });
});