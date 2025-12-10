import request from 'supertest';
import app from '../../index';

describe('API Smoke Tests', () => {
  describe('Health Check', () => {
    it('should return API information', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('version');
      expect(response.body).toHaveProperty('endpoints');
    });
  });

  describe('Dashboard Endpoints', () => {
    it('should return empty dashboard list', async () => {
      const response = await request(app)
        .get('/api/v1/dashboards')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should handle dashboard creation with minimal data', async () => {
      const response = await request(app)
        .post('/api/v1/dashboards')
        .send({
          slug: 'smoke-test-dashboard',
          name: 'Smoke Test Dashboard'
        })
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('slug', 'smoke-test-dashboard');
    });

    it('should retrieve created dashboard', async () => {
      const response = await request(app)
        .get('/api/v1/dashboards/smoke-test-dashboard')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('slug', 'smoke-test-dashboard');
    });
  });

  describe('Template Endpoints', () => {
    it('should return template list', async () => {
      const response = await request(app)
        .get('/api/v1/templates')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should return template preview', async () => {
      const response = await request(app)
        .get('/api/v1/templates/preview')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('template');
      expect(response.body.data).toHaveProperty('componentCount');
    });

    it('should generate template thumbnails', async () => {
      const response = await request(app)
        .get('/api/v1/templates/sales-dashboard/thumbnail')
        .expect(200);

      expect(response.headers['content-type']).toBe('image/svg+xml');
    });
  });

  describe('Component Endpoints', () => {
    let componentId: string;

    beforeAll(async () => {
      // Create a component for testing
      const dashboardResponse = await request(app)
        .post('/api/v1/dashboards')
        .send({
          slug: 'component-test-dashboard',
          name: 'Component Test Dashboard'
        });

      const componentResponse = await request(app)
        .post('/api/v1/dashboards/component-test-dashboard/components')
        .send({
          type: 'metric-card',
          name: 'Test Component',
          position: { x: 0, y: 0, w: 4, h: 4 },
          config: {},
          dataSource: { type: 'manual' }
        });

      componentId = componentResponse.body.data.componentId;
    });

    it('should retrieve component with data', async () => {
      const response = await request(app)
        .get(`/api/v1/components/${componentId}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('componentId', componentId);
    });

    it('should update component schema', async () => {
      const response = await request(app)
        .put(`/api/v1/components/${componentId}/schema`)
        .send({
          fieldSchema: [
            { name: 'value', type: 'number', required: true }
          ]
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });

    it('should add component data', async () => {
      const response = await request(app)
        .post(`/api/v1/components/${componentId}/data`)
        .send({
          data: { value: 100 }
        })
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for non-existent dashboard', async () => {
      const response = await request(app)
        .get('/api/v1/dashboards/non-existent-dashboard')
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 404 for non-existent component', async () => {
      const response = await request(app)
        .get('/api/v1/components/non-existent-component')
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/api/v1/non-existent-endpoint')
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body.error).toHaveProperty('message', 'Route not found');
    });
  });
});