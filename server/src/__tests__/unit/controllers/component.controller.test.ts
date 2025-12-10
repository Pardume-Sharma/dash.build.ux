import request from 'supertest';
import express from 'express';
import { componentController } from '../../../controllers/component.controller';
import { Component } from '../../../models/Component.model';
import { ComponentData } from '../../../models/ComponentData.model';
import { Dashboard } from '../../../models/Dashboard.model';

// Mock the models
jest.mock('../../../models/Component.model');
jest.mock('../../../models/ComponentData.model');
jest.mock('../../../models/Dashboard.model');

const MockedComponent = Component as jest.Mocked<typeof Component>;
const MockedComponentData = ComponentData as jest.Mocked<typeof ComponentData>;
const MockedDashboard = Dashboard as jest.Mocked<typeof Dashboard>;

describe('Component Controller', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new component successfully', async () => {
      const mockDashboard = {
        _id: 'dashboard-id',
        slug: 'test-dashboard'
      };

      const mockComponent = {
        _id: 'component-id',
        componentId: 'comp123',
        dashboardSlug: 'test-dashboard',
        type: 'metric-card',
        name: 'Test Component',
        position: { x: 0, y: 0, w: 4, h: 4 }
      };

      MockedDashboard.findOne = jest.fn().mockResolvedValue(mockDashboard);
      MockedComponent.create = jest.fn().mockResolvedValue(mockComponent);

      app.post('/component/:slug', componentController.create);

      const response = await request(app)
        .post('/component/test-dashboard')
        .send({
          type: 'metric-card',
          name: 'Test Component',
          position: { x: 0, y: 0, w: 4, h: 4 },
          config: {},
          dataSource: { type: 'manual' }
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.type).toBe('metric-card');
      expect(MockedComponent.create).toHaveBeenCalled();
    });

    it('should return 404 if dashboard not found', async () => {
      MockedDashboard.findOne = jest.fn().mockResolvedValue(null);

      app.post('/component/:slug', componentController.create);

      const response = await request(app)
        .post('/component/nonexistent')
        .send({
          type: 'metric-card',
          name: 'Test Component'
        });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('getById', () => {
    it('should return component with data', async () => {
      const mockComponent = {
        _id: 'component-id',
        componentId: 'comp123',
        type: 'metric-card',
        name: 'Test Component',
        lean: jest.fn().mockResolvedValue({
          componentId: 'comp123',
          type: 'metric-card',
          name: 'Test Component'
        })
      };

      const mockData = [
        { _id: 'data1', data: { value: 100 } },
        { _id: 'data2', data: { value: 200 } }
      ];

      MockedComponent.findOne = jest.fn().mockReturnValue(mockComponent);
      MockedComponentData.find = jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockData)
      });
      MockedComponentData.countDocuments = jest.fn().mockResolvedValue(2);

      app.get('/component/:id', componentController.getById);

      const response = await request(app)
        .get('/component/comp123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.data).toHaveLength(2);
    });

    it('should return 404 if component not found', async () => {
      MockedComponent.findOne = jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(null)
      });

      app.get('/component/:id', componentController.getById);

      const response = await request(app)
        .get('/component/nonexistent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('update', () => {
    it('should update component successfully', async () => {
      const mockComponent = {
        _id: 'component-id',
        componentId: 'comp123',
        fieldSchema: [],
        save: jest.fn().mockResolvedValue(true)
      };

      MockedComponent.findOne = jest.fn().mockResolvedValue(mockComponent);

      app.patch('/component/:id', componentController.update);

      const response = await request(app)
        .patch('/component/comp123')
        .send({
          name: 'Updated Component',
          position: { x: 1, y: 1, w: 6, h: 4 }
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(mockComponent.save).toHaveBeenCalled();
    });

    it('should prevent changing field types when data exists', async () => {
      const mockComponent = {
        _id: 'component-id',
        componentId: 'comp123',
        fieldSchema: [{ name: 'value', type: 'number' }],
        save: jest.fn()
      };

      MockedComponent.findOne = jest.fn().mockResolvedValue(mockComponent);

      app.patch('/component/:id', componentController.update);

      const response = await request(app)
        .patch('/component/comp123')
        .send({
          fieldSchema: [{ name: 'value', type: 'string' }] // Changing type
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Cannot change type');
    });
  });

  describe('delete', () => {
    it('should delete component and its data', async () => {
      const mockComponent = {
        _id: 'component-id',
        componentId: 'comp123',
        deleteOne: jest.fn().mockResolvedValue(true)
      };

      MockedComponent.findOne = jest.fn().mockResolvedValue(mockComponent);
      MockedComponentData.deleteMany = jest.fn().mockResolvedValue({ deletedCount: 3 });

      app.delete('/component/:id', componentController.delete);

      const response = await request(app)
        .delete('/component/comp123');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(MockedComponentData.deleteMany).toHaveBeenCalledWith({ componentId: 'comp123' });
      expect(mockComponent.deleteOne).toHaveBeenCalled();
    });
  });

  describe('updateSchema', () => {
    it('should update schema when no data exists', async () => {
      const mockComponent = {
        _id: 'component-id',
        componentId: 'comp123',
        fieldSchema: [],
        save: jest.fn().mockResolvedValue(true)
      };

      MockedComponent.findOne = jest.fn().mockResolvedValue(mockComponent);
      MockedComponentData.countDocuments = jest.fn().mockResolvedValue(0);

      app.put('/component/:id/schema', componentController.updateSchema);

      const response = await request(app)
        .put('/component/comp123/schema')
        .send({
          fieldSchema: [
            { name: 'title', type: 'string', required: true },
            { name: 'value', type: 'number', required: false }
          ]
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(mockComponent.save).toHaveBeenCalled();
    });

    it('should allow adding new fields when data exists', async () => {
      const mockComponent = {
        _id: 'component-id',
        componentId: 'comp123',
        fieldSchema: [{ name: 'title', type: 'string' }],
        save: jest.fn().mockResolvedValue(true)
      };

      MockedComponent.findOne = jest.fn().mockResolvedValue(mockComponent);
      MockedComponentData.countDocuments = jest.fn().mockResolvedValue(5);

      app.put('/component/:id/schema', componentController.updateSchema);

      const response = await request(app)
        .put('/component/comp123/schema')
        .send({
          fieldSchema: [
            { name: 'title', type: 'string' }, // Existing field
            { name: 'description', type: 'string' } // New field
          ]
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('existing fields locked');
    });

    it('should prevent removing fields when data exists', async () => {
      const mockComponent = {
        _id: 'component-id',
        componentId: 'comp123',
        fieldSchema: [
          { name: 'title', type: 'string' },
          { name: 'value', type: 'number' }
        ]
      };

      MockedComponent.findOne = jest.fn().mockResolvedValue(mockComponent);
      MockedComponentData.countDocuments = jest.fn().mockResolvedValue(5);

      app.put('/component/:id/schema', componentController.updateSchema);

      const response = await request(app)
        .put('/component/comp123/schema')
        .send({
          fieldSchema: [
            { name: 'title', type: 'string' }
            // Missing 'value' field - should fail
          ]
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Cannot remove field');
    });
  });
});