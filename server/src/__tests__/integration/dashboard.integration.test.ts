import request from 'supertest';
import app from '../../index';
import { Dashboard } from '../../models/Dashboard.model';
import { Component } from '../../models/Component.model';
import { ComponentData } from '../../models/ComponentData.model';

describe('Dashboard Integration Tests', () => {
  describe('Complete Dashboard Workflow', () => {
    let dashboardSlug: string;
    let componentId: string;

    it('should create a complete dashboard workflow', async () => {
      // Step 1: Create Dashboard
      const dashboardResponse = await request(app)
        .post('/api/v1/dashboards')
        .send({
          slug: 'integration-test-dashboard',
          name: 'Integration Test Dashboard',
          description: 'Dashboard for integration testing',
          visibility: 'private',
          tags: ['test', 'integration']
        })
        .expect(201);

      expect(dashboardResponse.body.success).toBe(true);
      dashboardSlug = dashboardResponse.body.data.slug;

      // Step 2: Add Component to Dashboard
      const componentResponse = await request(app)
        .post(`/api/v1/dashboards/${dashboardSlug}/components`)
        .send({
          type: 'metric-card',
          name: 'Revenue Metric',
          position: { x: 0, y: 0, w: 4, h: 3 },
          config: { showTrend: true, showIcon: true },
          dataSource: { type: 'manual' },
          fieldSchema: [],
          styling: {}
        })
        .expect(201);

      expect(componentResponse.body.success).toBe(true);
      componentId = componentResponse.body.data.componentId;

      // Step 3: Define Component Schema
      const schemaResponse = await request(app)
        .put(`/api/v1/components/${componentId}/schema`)
        .send({
          fieldSchema: [
            { name: 'value', type: 'number', required: true },
            { name: 'trend', type: 'number', required: false },
            { name: 'period', type: 'string', required: false }
          ]
        })
        .expect(200);

      expect(schemaResponse.body.success).toBe(true);

      // Step 4: Add Data to Component
      const dataResponse = await request(app)
        .post(`/api/v1/components/${componentId}/data`)
        .send({
          data: {
            value: 125000,
            trend: 15.5,
            period: 'vs last month'
          }
        })
        .expect(201);

      expect(dataResponse.body.success).toBe(true);

      // Step 5: Retrieve Dashboard with Components and Data
      const fullDashboardResponse = await request(app)
        .get(`/api/v1/dashboards/${dashboardSlug}`)
        .expect(200);

      expect(fullDashboardResponse.body.success).toBe(true);
      expect(fullDashboardResponse.body.data.components).toHaveLength(1);

      // Step 6: Update Component Position (Drag & Drop)
      const positionResponse = await request(app)
        .patch(`/api/v1/components/${componentId}`)
        .send({
          position: { x: 2, y: 1, w: 6, h: 4 }
        })
        .expect(200);

      expect(positionResponse.body.success).toBe(true);

      // Step 7: Add More Data
      await request(app)
        .post(`/api/v1/components/${componentId}/data`)
        .send({
          data: {
            value: 135000,
            trend: 18.2,
            period: 'current month'
          }
        })
        .expect(201);

      // Step 8: Verify Data Count
      const componentDataResponse = await request(app)
        .get(`/api/v1/components/${componentId}`)
        .expect(200);

      expect(componentDataResponse.body.data.data).toHaveLength(2);

      // Step 9: Update Dashboard Settings
      const updateResponse = await request(app)
        .patch(`/api/v1/dashboards/${dashboardSlug}`)
        .send({
          name: 'Updated Integration Test Dashboard',
          description: 'Updated description',
          visibility: 'public'
        })
        .expect(200);

      expect(updateResponse.body.success).toBe(true);
      expect(updateResponse.body.data.visibility).toBe('public');

      // Step 10: Delete Component
      const deleteComponentResponse = await request(app)
        .delete(`/api/v1/components/${componentId}`)
        .expect(200);

      expect(deleteComponentResponse.body.success).toBe(true);

      // Step 11: Verify Component Deleted
      await request(app)
        .get(`/api/v1/components/${componentId}`)
        .expect(404);

      // Step 12: Delete Dashboard
      const deleteDashboardResponse = await request(app)
        .delete(`/api/v1/dashboards/${dashboardSlug}`)
        .expect(200);

      expect(deleteDashboardResponse.body.success).toBe(true);

      // Step 13: Verify Dashboard Deleted
      await request(app)
        .get(`/api/v1/dashboards/${dashboardSlug}`)
        .expect(404);
    });
  });

  describe('Template Installation Workflow', () => {
    it('should install template and create functional dashboard', async () => {
      // Step 1: Get Available Templates
      const templatesResponse = await request(app)
        .get('/api/v1/templates')
        .expect(200);

      expect(templatesResponse.body.success).toBe(true);
      expect(templatesResponse.body.data.length).toBeGreaterThan(0);

      // Step 2: Install Sales Template
      const installResponse = await request(app)
        .post('/api/v1/templates/sales-dashboard/install')
        .send({
          slug: 'integration-sales-dashboard'
        })
        .expect(201);

      expect(installResponse.body.success).toBe(true);
      expect(installResponse.body.data.dashboard.slug).toBe('integration-sales-dashboard');

      // Step 3: Verify Dashboard Created
      const dashboardResponse = await request(app)
        .get('/api/v1/dashboards/integration-sales-dashboard')
        .expect(200);

      expect(dashboardResponse.body.success).toBe(true);
      expect(dashboardResponse.body.data.components.length).toBeGreaterThan(0);

      // Step 4: Verify Components Have Data
      const firstComponent = dashboardResponse.body.data.components[0];
      const componentDataResponse = await request(app)
        .get(`/api/v1/components/${firstComponent.componentId}`)
        .expect(200);

      expect(componentDataResponse.body.success).toBe(true);
      expect(componentDataResponse.body.data.data.length).toBeGreaterThan(0);

      // Step 5: Test Component Functionality
      const newDataResponse = await request(app)
        .post(`/api/v1/components/${firstComponent.componentId}/data`)
        .send({
          data: { value: 200000, trend: 25.0 }
        })
        .expect(201);

      expect(newDataResponse.body.success).toBe(true);

      // Cleanup
      await request(app)
        .delete('/api/v1/dashboards/integration-sales-dashboard')
        .expect(200);
    });
  });

  describe('Password Protection Workflow', () => {
    it('should handle password-protected dashboard workflow', async () => {
      // Step 1: Create Password-Protected Dashboard
      const dashboardResponse = await request(app)
        .post('/api/v1/dashboards')
        .send({
          slug: 'password-test-dashboard',
          name: 'Password Test Dashboard',
          visibility: 'password-protected',
          password: 'testpassword123'
        })
        .expect(201);

      expect(dashboardResponse.body.success).toBe(true);

      // Step 2: Verify Password Required
      const protectedResponse = await request(app)
        .get('/api/v1/dashboards/password-test-dashboard')
        .expect(200);

      expect(protectedResponse.body.data.visibility).toBe('password-protected');

      // Step 3: Test Correct Password
      const correctPasswordResponse = await request(app)
        .post('/api/v1/dashboards/password-test-dashboard/verify-password')
        .send({ password: 'testpassword123' })
        .expect(200);

      expect(correctPasswordResponse.body.success).toBe(true);

      // Step 4: Test Incorrect Password
      const incorrectPasswordResponse = await request(app)
        .post('/api/v1/dashboards/password-test-dashboard/verify-password')
        .send({ password: 'wrongpassword' })
        .expect(401);

      expect(incorrectPasswordResponse.body.success).toBe(false);

      // Cleanup
      await request(app)
        .delete('/api/v1/dashboards/password-test-dashboard')
        .expect(200);
    });
  });

  describe('Schema Locking Workflow', () => {
    it('should enforce schema locking when data exists', async () => {
      // Step 1: Create Dashboard and Component
      await request(app)
        .post('/api/v1/dashboards')
        .send({
          slug: 'schema-lock-test',
          name: 'Schema Lock Test'
        })
        .expect(201);

      const componentResponse = await request(app)
        .post('/api/v1/dashboards/schema-lock-test/components')
        .send({
          type: 'table',
          name: 'Test Table',
          position: { x: 0, y: 0, w: 8, h: 4 }
        })
        .expect(201);

      const componentId = componentResponse.body.data.componentId;

      // Step 2: Define Initial Schema
      await request(app)
        .put(`/api/v1/components/${componentId}/schema`)
        .send({
          fieldSchema: [
            { name: 'name', type: 'string', required: true },
            { name: 'value', type: 'number', required: true }
          ]
        })
        .expect(200);

      // Step 3: Add Data
      await request(app)
        .post(`/api/v1/components/${componentId}/data`)
        .send({
          data: { name: 'Test Item', value: 100 }
        })
        .expect(201);

      // Step 4: Try to Change Field Type (Should Fail)
      const changeTypeResponse = await request(app)
        .put(`/api/v1/components/${componentId}/schema`)
        .send({
          fieldSchema: [
            { name: 'name', type: 'number', required: true }, // Changed type
            { name: 'value', type: 'number', required: true }
          ]
        })
        .expect(400);

      expect(changeTypeResponse.body.success).toBe(false);
      expect(changeTypeResponse.body.error.message).toContain('Cannot change type');

      // Step 5: Add New Field (Should Work)
      const addFieldResponse = await request(app)
        .put(`/api/v1/components/${componentId}/schema`)
        .send({
          fieldSchema: [
            { name: 'name', type: 'string', required: true },
            { name: 'value', type: 'number', required: true },
            { name: 'description', type: 'string', required: false } // New field
          ]
        })
        .expect(200);

      expect(addFieldResponse.body.success).toBe(true);

      // Cleanup
      await request(app)
        .delete('/api/v1/dashboards/schema-lock-test')
        .expect(200);
    });
  });
});