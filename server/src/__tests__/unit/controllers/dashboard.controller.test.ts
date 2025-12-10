import request from 'supertest';
import express from 'express';
import { dashboardController } from '../../../controllers/dashboard.controller';
import { Dashboard } from '../../../models/Dashboard.model';
import { Component } from '../../../models/Component.model';

// Mock the models
jest.mock('../../../models/Dashboard.model');
jest.mock('../../../models/Component.model');

const MockedDashboard = Dashboard as jest.Mocked<typeof Dashboard>;
const MockedComponent = Component as jest.Mocked<typeof Component>;

describe('Dashboard Controller', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new dashboard successfully', async () => {
      const mockDashboard = {
        _id: 'dashboard-id',
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        description: 'A test dashboard',
        visibility: 'private',
        createdBy: 'user-id',
        save: jest.fn().mockResolvedValue(true)
      };

      MockedDashboard.findOne = jest.fn().mockResolvedValue(null);
      MockedDashboard.create = jest.fn().mockResolvedValue(mockDashboard);

      app.post('/dashboard', dashboardController.create);

      const response = await request(app)
        .post('/dashboard')
        .send({
          slug: 'test-dashboard',
          name: 'Test Dashboard',
          description: 'A test dashboard',
          visibility: 'private'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.slug).toBe('test-dashboard');
      expect(MockedDashboard.create).toHaveBeenCalledWith(
        expect.objectContaining({
          slug: 'test-dashboard',
          name: 'Test Dashboard'
        })
      );
    });

    it('should return 409 if dashboard slug already exists', async () => {
      const existingDashboard = {
        _id: 'existing-id',
        slug: 'existing-dashboard'
      };

      MockedDashboard.findOne = jest.fn().mockResolvedValue(existingDashboard);

      app.post('/dashboard', dashboardController.create);

      const response = await request(app)
        .post('/dashboard')
        .send({
          slug: 'existing-dashboard',
          name: 'Test Dashboard'
        });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('already exists');
    });

    it('should validate required fields', async () => {
      app.post('/dashboard', dashboardController.create);

      const response = await request(app)
        .post('/dashboard')
        .send({
          // Missing required fields
        });

      expect(response.status).toBe(400);
    });
  });

  describe('getBySlug', () => {
    it('should return dashboard with components', async () => {
      const mockDashboard = {
        _id: 'dashboard-id',
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue({
          _id: 'dashboard-id',
          slug: 'test-dashboard',
          name: 'Test Dashboard',
          components: []
        })
      };

      MockedDashboard.findOne = jest.fn().mockReturnValue(mockDashboard);

      app.get('/dashboard/:slug', dashboardController.getBySlug);

      const response = await request(app)
        .get('/dashboard/test-dashboard');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.slug).toBe('test-dashboard');
    });

    it('should return 404 if dashboard not found', async () => {
      MockedDashboard.findOne = jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(null)
      });

      app.get('/dashboard/:slug', dashboardController.getBySlug);

      const response = await request(app)
        .get('/dashboard/nonexistent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('update', () => {
    it('should update dashboard successfully', async () => {
      const mockDashboard = {
        _id: 'dashboard-id',
        slug: 'test-dashboard',
        name: 'Test Dashboard',
        save: jest.fn().mockResolvedValue(true)
      };

      MockedDashboard.findOne = jest.fn().mockResolvedValue(mockDashboard);

      app.patch('/dashboard/:slug', dashboardController.update);

      const response = await request(app)
        .patch('/dashboard/test-dashboard')
        .send({
          name: 'Updated Dashboard',
          description: 'Updated description'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(mockDashboard.save).toHaveBeenCalled();
    });

    it('should hash password when updating to password-protected', async () => {
      const mockDashboard = {
        _id: 'dashboard-id',
        slug: 'test-dashboard',
        visibility: 'private',
        save: jest.fn().mockResolvedValue(true)
      };

      MockedDashboard.findOne = jest.fn().mockResolvedValue(mockDashboard);

      app.patch('/dashboard/:slug', dashboardController.update);

      const response = await request(app)
        .patch('/dashboard/test-dashboard')
        .send({
          visibility: 'password-protected',
          password: 'newpassword'
        });

      expect(response.status).toBe(200);
      expect(mockDashboard.save).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete dashboard and its components', async () => {
      const mockDashboard = {
        _id: 'dashboard-id',
        slug: 'test-dashboard',
        deleteOne: jest.fn().mockResolvedValue(true)
      };

      MockedDashboard.findOne = jest.fn().mockResolvedValue(mockDashboard);
      MockedComponent.deleteMany = jest.fn().mockResolvedValue({ deletedCount: 5 });

      app.delete('/dashboard/:slug', dashboardController.delete);

      const response = await request(app)
        .delete('/dashboard/test-dashboard');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(MockedComponent.deleteMany).toHaveBeenCalledWith({ dashboardSlug: 'test-dashboard' });
      expect(mockDashboard.deleteOne).toHaveBeenCalled();
    });
  });

  describe('verifyPassword', () => {
    it('should verify correct password', async () => {
      const mockDashboard = {
        _id: 'dashboard-id',
        slug: 'test-dashboard',
        visibility: 'password-protected',
        password: '$2a$12$hashedpassword'
      };

      MockedDashboard.findOne = jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue(mockDashboard)
      });

      // Mock bcrypt
      const bcrypt = require('bcryptjs');
      bcrypt.compare = jest.fn().mockResolvedValue(true);

      app.post('/dashboard/:slug/verify-password', dashboardController.verifyPassword);

      const response = await request(app)
        .post('/dashboard/test-dashboard/verify-password')
        .send({ password: 'correctpassword' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const mockDashboard = {
        _id: 'dashboard-id',
        slug: 'test-dashboard',
        visibility: 'password-protected',
        password: '$2a$12$hashedpassword'
      };

      MockedDashboard.findOne = jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue(mockDashboard)
      });

      // Mock bcrypt
      const bcrypt = require('bcryptjs');
      bcrypt.compare = jest.fn().mockResolvedValue(false);

      app.post('/dashboard/:slug/verify-password', dashboardController.verifyPassword);

      const response = await request(app)
        .post('/dashboard/test-dashboard/verify-password')
        .send({ password: 'wrongpassword' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});