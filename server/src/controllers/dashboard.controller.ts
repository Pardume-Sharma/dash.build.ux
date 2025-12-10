import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { asyncHandler } from '../utils/asyncHandler';
import { createError } from '../middleware/errorHandler';
import { Dashboard } from '../models/Dashboard.model';
import { Component } from '../models/Component.model';
import { ComponentData } from '../models/ComponentData.model';
import { Version } from '../models/Version.model';
import { createDashboardSchema, updateDashboardSchema } from '../validators/dashboard.validator';
import { config } from '../config/config';

export const dashboardController = {
  // Create dashboard
  create: asyncHandler(async (req: Request, res: Response) => {
    const validatedData = createDashboardSchema.parse(req.body);
    
    // Check if slug already exists
    const existing = await Dashboard.findOne({ slug: validatedData.slug });
    if (existing) {
      throw createError('Dashboard with this slug already exists', 409);
    }
    
    // Hash password if visibility is password-protected
    if (validatedData.visibility === 'password-protected' && validatedData.password) {
      const salt = await bcrypt.genSalt(config.bcryptSaltRounds);
      validatedData.password = await bcrypt.hash(validatedData.password, salt);
    }
    
    const dashboard = await Dashboard.create({
      ...validatedData,
      createdBy: req.user!._id.toString(),
    });
    
    res.status(201).json({
      success: true,
      data: dashboard,
    });
  }),

  // Get dashboard by slug with components and their data (optimized single call)
  getBySlug: asyncHandler(async (req: Request, res: Response) => {
    const { slug } = req.params;
    const userId = req.user!._id;
    
    const dashboard = await Dashboard.findOne({ slug }).lean();
    if (!dashboard) {
      throw createError('Dashboard not found', 404);
    }

    // Check if user owns this dashboard or if it's a public system dashboard
    if (!dashboard.isSystemDashboard && dashboard.createdBy.toString() !== userId.toString()) {
      throw createError('Access denied', 403);
    }
    
    // Don't return password hash to client
    const { password, ...dashboardWithoutPassword } = dashboard;
    
    // Fetch components and their data in parallel for better performance
    const components = await Component.find({ dashboardSlug: slug }).lean();
    
    // Get all component data in a single query using aggregation
    const componentIds = components.map(c => c.componentId);
    
    const componentDataMap = new Map();
    if (componentIds.length > 0) {
      const allComponentData = await ComponentData.find({ 
        componentId: { $in: componentIds } 
      }).lean();
      
      // Group data by componentId for efficient lookup
      allComponentData.forEach(dataItem => {
        if (!componentDataMap.has(dataItem.componentId)) {
          componentDataMap.set(dataItem.componentId, []);
        }
        componentDataMap.get(dataItem.componentId).push(dataItem);
      });
    }
    
    // Attach data to each component
    const componentsWithData = components.map(component => ({
      ...component,
      data: componentDataMap.get(component.componentId) || [],
      pagination: {
        page: 1,
        limit: 100,
        total: componentDataMap.get(component.componentId)?.length || 0,
        pages: 1
      }
    }));
    
    res.status(200).json({
      success: true,
      data: {
        ...dashboardWithoutPassword,
        components: componentsWithData,
        requiresPassword: dashboard.visibility === 'password-protected',
      },
    });
  }),
  
  // Verify dashboard password
  verifyPassword: asyncHandler(async (req: Request, res: Response) => {
    const { slug } = req.params;
    const { password } = req.body;
    
    // Explicitly select password field (it's excluded by default)
    const dashboard = await Dashboard.findOne({ slug }).select('+password');
    if (!dashboard) {
      throw createError('Dashboard not found', 404);
    }
    
    if (dashboard.visibility !== 'password-protected') {
      return res.status(400).json({
        success: false,
        message: 'Dashboard is not password-protected',
      });
    }
    
    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required',
      });
    }
    
    // Compare password with hashed password
    const isValid = await bcrypt.compare(password, dashboard.password || '');
    
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password',
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Password verified',
    });
  }),

  // Get all dashboards
  getAll: asyncHandler(async (req: Request, res: Response) => {
    const { page = 1, limit = 20, tags, visibility } = req.query;
    
    const query: any = {};
    if (tags) query.tags = { $in: (tags as string).split(',') };
    if (visibility) query.visibility = visibility;
    
    const dashboards = await Dashboard.find(query)
      .sort({ updatedAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .lean();
    
    const total = await Dashboard.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: dashboards,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  }),

  // Update dashboard
  update: asyncHandler(async (req: Request, res: Response) => {
    const { slug } = req.params;
    const userId = req.user!._id;
    const validatedData = updateDashboardSchema.parse(req.body);
    
    const dashboard = await Dashboard.findOne({ slug });
    if (!dashboard) {
      throw createError('Dashboard not found', 404);
    }

    // Check ownership
    if (dashboard.createdBy.toString() !== userId.toString()) {
      throw createError('Access denied', 403);
    }
    
    // Create version snapshot before update
    const components = await Component.find({ dashboardSlug: slug }).lean();
    await Version.create({
      dashboardSlug: slug,
      version: dashboard.version,
      snapshot: {
        dashboard: dashboard.toObject(),
        components,
      },
      createdBy: userId.toString(),
    });
    
    // Update dashboard fields
    if (validatedData.name) dashboard.name = validatedData.name;
    if (validatedData.description !== undefined) dashboard.description = validatedData.description;
    if (validatedData.visibility) dashboard.visibility = validatedData.visibility;
    if (validatedData.tags) dashboard.tags = validatedData.tags;
    if (validatedData.theme) dashboard.theme = validatedData.theme;
    if (validatedData.refreshInterval !== undefined) dashboard.refreshInterval = validatedData.refreshInterval;
    
    // Hash password if provided and visibility is password-protected
    if (validatedData.password && validatedData.visibility === 'password-protected') {
      const salt = await bcrypt.genSalt(config.bcryptSaltRounds);
      dashboard.password = await bcrypt.hash(validatedData.password, salt);
    }
    
    dashboard.version += 1;
    await dashboard.save();
    
    res.status(200).json({
      success: true,
      data: dashboard,
    });
  }),

  // Delete dashboard
  delete: asyncHandler(async (req: Request, res: Response) => {
    const { slug } = req.params;
    const userId = req.user!._id;
    
    const dashboard = await Dashboard.findOne({ slug });
    if (!dashboard) {
      throw createError('Dashboard not found', 404);
    }

    // Check ownership
    if (dashboard.createdBy.toString() !== userId.toString()) {
      throw createError('Access denied', 403);
    }
    
    // Delete all components
    await Component.deleteMany({ dashboardSlug: slug });
    
    // Delete dashboard
    await dashboard.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Dashboard deleted successfully',
    });
  }),

  // Get version history
  getVersions: asyncHandler(async (req: Request, res: Response) => {
    const { slug } = req.params;
    
    const versions = await Version.find({ dashboardSlug: slug })
      .sort({ version: -1 })
      .select('-snapshot')
      .lean();
    
    res.status(200).json({
      success: true,
      data: versions,
    });
  }),

  // Restore version
  restoreVersion: asyncHandler(async (req: Request, res: Response) => {
    const { slug, version } = req.params;
    
    const versionDoc = await Version.findOne({ 
      dashboardSlug: slug, 
      version: Number(version) 
    });
    
    if (!versionDoc) {
      throw createError('Version not found', 404);
    }
    
    // Restore dashboard
    const dashboard = await Dashboard.findOne({ slug });
    if (!dashboard) {
      throw createError('Dashboard not found', 404);
    }
    
    Object.assign(dashboard, versionDoc.snapshot.dashboard);
    dashboard.version += 1;
    await dashboard.save();
    
    // Restore components
    await Component.deleteMany({ dashboardSlug: slug });
    if (versionDoc.snapshot.components.length > 0) {
      await Component.insertMany(versionDoc.snapshot.components);
    }
    
    res.status(200).json({
      success: true,
      message: 'Version restored successfully',
      data: dashboard,
    });
  }),
};
