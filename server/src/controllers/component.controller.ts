import { Request, Response } from 'express';
import { nanoid } from 'nanoid';
import { asyncHandler } from '../utils/asyncHandler';
import { createError } from '../middleware/errorHandler';
import { Component } from '../models/Component.model';
import { ComponentData } from '../models/ComponentData.model';
import { Dashboard } from '../models/Dashboard.model';
import { createComponentSchema, updateComponentSchema } from '../validators/dashboard.validator';

export const componentController = {
  // Create component
  create: asyncHandler(async (req: Request, res: Response) => {
    const { slug } = req.params;
    const validatedData = createComponentSchema.parse(req.body);
    
    // Verify dashboard exists
    const dashboard = await Dashboard.findOne({ slug });
    if (!dashboard) {
      throw createError('Dashboard not found', 404);
    }
    
    const component = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: slug,
      ...validatedData,
    });
    
    res.status(201).json({
      success: true,
      data: component,
    });
  }),

  // Get component by ID with data
  getById: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { page = 1, limit = 100 } = req.query;
    const userId = req.user!._id;
    
    const component = await Component.findOne({ componentId: id }).lean();
    if (!component) {
      throw createError('Component not found', 404);
    }

    // Check if user owns the dashboard this component belongs to
    const dashboard = await Dashboard.findOne({ slug: component.dashboardSlug }).lean();
    if (!dashboard) {
      throw createError('Dashboard not found', 404);
    }

    if (!dashboard.isSystemDashboard && dashboard.createdBy.toString() !== userId.toString()) {
      throw createError('Access denied', 403);
    }
    
    const data = await ComponentData.find({ componentId: id })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .lean();
    
    const total = await ComponentData.countDocuments({ componentId: id });
    
    res.status(200).json({
      success: true,
      data: {
        ...component,
        data,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  }),

  // Update component
  update: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const validatedData = updateComponentSchema.parse(req.body);
    
    const component = await Component.findOne({ componentId: id });
    if (!component) {
      throw createError('Component not found', 404);
    }
    
    // Check field schema immutability
    if (validatedData.fieldSchema) {
      const existingFields = component.fieldSchema.map(f => f.name);
      const newFields = validatedData.fieldSchema.map(f => f.name);
      
      // Check if any existing fields are being removed or modified
      for (const field of component.fieldSchema) {
        const newField = validatedData.fieldSchema.find(f => f.name === field.name);
        if (newField && newField.type !== field.type) {
          throw createError(`Cannot change type of existing field: ${field.name}`, 400);
        }
      }
    }
    
    Object.assign(component, validatedData);
    await component.save();
    
    res.status(200).json({
      success: true,
      data: component,
    });
  }),

  // Delete component
  delete: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const component = await Component.findOne({ componentId: id });
    if (!component) {
      throw createError('Component not found', 404);
    }
    
    // Delete all component data
    await ComponentData.deleteMany({ componentId: id });
    
    // Delete component
    await component.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Component deleted successfully',
    });
  }),

  // Duplicate component
  duplicate: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const component = await Component.findOne({ componentId: id }).lean();
    if (!component) {
      throw createError('Component not found', 404);
    }
    
    const newComponent = await Component.create({
      ...component,
      _id: undefined,
      componentId: nanoid(10),
      name: `${component.name} (Copy)`,
      position: {
        ...component.position,
        x: component.position.x + 1,
        y: component.position.y + 1,
      },
    });
    
    // Copy data if exists
    const data = await ComponentData.find({ componentId: id }).lean();
    if (data.length > 0) {
      const newData = data.map(d => ({
        ...d,
        _id: undefined,
        componentId: newComponent.componentId,
      }));
      await ComponentData.insertMany(newData);
    }
    
    res.status(201).json({
      success: true,
      data: newComponent,
    });
  }),

  // Get component schema
  getSchema: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    const component = await Component.findOne({ componentId: id });
    if (!component) {
      throw createError('Component not found', 404);
    }
    
    // Check if component has data
    const dataCount = await ComponentData.countDocuments({ componentId: id });
    
    res.status(200).json({
      success: true,
      data: {
        fieldSchema: component.fieldSchema,
        hasData: dataCount > 0,
        isLocked: dataCount > 0, // Schema is locked if data exists
      },
    });
  }),

  // Update component schema
  updateSchema: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { fieldSchema } = req.body;
    
    const component = await Component.findOne({ componentId: id });
    if (!component) {
      throw createError('Component not found', 404);
    }
    
    // Check if component has data
    const dataCount = await ComponentData.countDocuments({ componentId: id });
    
    if (dataCount > 0) {
      // Schema is locked - only allow adding new fields
      const existingFields = component.fieldSchema.map(f => f.name);
      
      // Check if any existing fields are being removed or type changed
      for (const field of component.fieldSchema) {
        const newField = fieldSchema.find((f: any) => f.name === field.name);
        if (!newField) {
          throw createError(`Cannot remove field "${field.name}" - component has existing data`, 400);
        }
        if (newField.type !== field.type) {
          throw createError(`Cannot change type of field "${field.name}" - component has existing data`, 400);
        }
      }
    }
    
    component.fieldSchema = fieldSchema;
    await component.save();
    
    res.status(200).json({
      success: true,
      data: component,
      message: dataCount > 0 ? 'Schema updated (existing fields locked)' : 'Schema updated',
    });
  }),
};
