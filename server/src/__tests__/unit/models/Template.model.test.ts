import { Template } from '../../../models/Template.model';
import { connectDatabase, disconnectDatabase } from '../../../config/database';

describe('Template Model', () => {
  beforeAll(async () => {
    await connectDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  beforeEach(async () => {
    await Template.deleteMany({});
  });

  describe('Schema Validation', () => {
    it('should create a template with required fields', async () => {
      const templateData = {
        templateId: 'test-template',
        name: 'Test Template',
        category: 'analytics',
        dashboardConfig: { theme: 'light' },
        createdBy: 'system'
      };

      const template = await Template.create(templateData);

      expect(template.templateId).toBe('test-template');
      expect(template.name).toBe('Test Template');
      expect(template.category).toBe('analytics');
      expect(template.createdBy).toBe('system');
      expect(template.rating).toBe(0); // default value
      expect(template.downloads).toBe(0); // default value
    });

    it('should enforce unique templateId constraint', async () => {
      const templateData = {
        templateId: 'duplicate-id',
        name: 'First Template',
        category: 'analytics',
        dashboardConfig: {},
        createdBy: 'system'
      };

      await Template.create(templateData);

      await expect(Template.create({
        ...templateData,
        name: 'Second Template'
      })).rejects.toThrow();
    });

    it('should trim string fields', async () => {
      const templateData = {
        templateId: 'test-template',
        name: '  Test Template  ',
        description: '  A test template  ',
        category: 'analytics',
        dashboardConfig: {},
        createdBy: 'system'
      };

      const template = await Template.create(templateData);
      expect(template.name).toBe('Test Template');
      expect(template.description).toBe('A test template');
    });

    it('should validate rating range', async () => {
      const templateData = {
        templateId: 'test-template',
        name: 'Test Template',
        category: 'analytics',
        dashboardConfig: {},
        rating: 6, // Invalid: max is 5
        createdBy: 'system'
      };

      await expect(Template.create(templateData)).rejects.toThrow();
    });

    it('should store complex dashboard configuration', async () => {
      const dashboardConfig = {
        theme: {
          primaryColor: '#ff0000',
          secondaryColor: '#00ff00'
        },
        layout: {
          cols: 12,
          rowHeight: 30
        },
        settings: {
          autoRefresh: true,
          refreshInterval: 30000
        }
      };

      const templateData = {
        templateId: 'complex-template',
        name: 'Complex Template',
        category: 'analytics',
        dashboardConfig,
        createdBy: 'system'
      };

      const template = await Template.create(templateData);
      expect(template.dashboardConfig).toEqual(dashboardConfig);
    });

    it('should store component configurations', async () => {
      const components = [
        {
          componentId: 'comp1',
          type: 'metric-card',
          name: 'Revenue',
          position: { x: 0, y: 0, w: 4, h: 3 },
          config: { title: 'Total Revenue', format: 'currency' },
          dataSource: { type: 'api', url: '/api/revenue' },
          fieldSchema: [
            { name: 'value', type: 'number', required: true },
            { name: 'currency', type: 'string', required: false }
          ]
        },
        {
          componentId: 'comp2',
          type: 'line-chart',
          name: 'Sales Trend',
          position: { x: 4, y: 0, w: 8, h: 6 },
          config: { xAxis: 'date', yAxis: 'sales' }
        }
      ];

      const templateData = {
        templateId: 'component-template',
        name: 'Component Template',
        category: 'sales',
        dashboardConfig: {},
        components,
        createdBy: 'system'
      };

      const template = await Template.create(templateData);
      expect(template.components).toHaveLength(2);
      expect(template.components[0].componentId).toBe('comp1');
      expect(template.components[1].type).toBe('line-chart');
    });

    it('should store sample data', async () => {
      const sampleData = {
        revenue: [
          { date: '2024-01-01', value: 10000 },
          { date: '2024-01-02', value: 12000 }
        ],
        users: [
          { name: 'John Doe', email: 'john@example.com' },
          { name: 'Jane Smith', email: 'jane@example.com' }
        ]
      };

      const templateData = {
        templateId: 'data-template',
        name: 'Data Template',
        category: 'analytics',
        dashboardConfig: {},
        sampleData,
        createdBy: 'system'
      };

      const template = await Template.create(templateData);
      expect(template.sampleData).toEqual(sampleData);
    });
  });

  describe('Indexes', () => {
    it('should have proper indexes for performance', async () => {
      const indexes = await Template.collection.getIndexes();
      
      // Check that required indexes exist
      const indexNames = Object.keys(indexes);
      expect(indexNames).toContain('templateId_1');
      expect(indexNames).toContain('category_1_rating_-1');
      expect(indexNames).toContain('downloads_-1');
    });
  });

  describe('Queries', () => {
    beforeEach(async () => {
      // Create test templates
      await Template.create([
        {
          templateId: 'analytics-1',
          name: 'Analytics Dashboard',
          category: 'analytics',
          dashboardConfig: {},
          rating: 4.5,
          downloads: 100,
          createdBy: 'system'
        },
        {
          templateId: 'sales-1',
          name: 'Sales Dashboard',
          category: 'sales',
          dashboardConfig: {},
          rating: 4.0,
          downloads: 50,
          createdBy: 'system'
        },
        {
          templateId: 'marketing-1',
          name: 'Marketing Dashboard',
          category: 'marketing',
          dashboardConfig: {},
          rating: 3.5,
          downloads: 200,
          createdBy: 'system'
        }
      ]);
    });

    it('should find templates by category', async () => {
      const analyticsTemplates = await Template.find({ category: 'analytics' });
      expect(analyticsTemplates).toHaveLength(1);
      expect(analyticsTemplates[0].name).toBe('Analytics Dashboard');
    });

    it('should sort templates by downloads', async () => {
      const templates = await Template.find().sort({ downloads: -1 });
      expect(templates[0].downloads).toBe(200); // marketing
      expect(templates[1].downloads).toBe(100); // analytics
      expect(templates[2].downloads).toBe(50);  // sales
    });

    it('should sort templates by rating', async () => {
      const templates = await Template.find().sort({ rating: -1 });
      expect(templates[0].rating).toBe(4.5); // analytics
      expect(templates[1].rating).toBe(4.0); // sales
      expect(templates[2].rating).toBe(3.5); // marketing
    });

    it('should find templates with minimum rating', async () => {
      const highRatedTemplates = await Template.find({ rating: { $gte: 4.0 } });
      expect(highRatedTemplates).toHaveLength(2);
    });

    it('should search templates by name', async () => {
      const searchResults = await Template.find({
        name: { $regex: 'Sales', $options: 'i' }
      });
      expect(searchResults).toHaveLength(1);
      expect(searchResults[0].name).toBe('Sales Dashboard');
    });
  });
});