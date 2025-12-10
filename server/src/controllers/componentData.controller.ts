import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { createError } from '../middleware/errorHandler';
import { Component } from '../models/Component.model';
import { ComponentData } from '../models/ComponentData.model';
import { componentDataSchema, bulkComponentDataSchema } from '../validators/dashboard.validator';
import { validateDataAgainstSchema } from '../utils/schemaValidator';

export const componentDataController = {
  // Insert single record
  insertOne: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const validatedData = componentDataSchema.parse(req.body);
    
    const component = await Component.findOne({ componentId: id });
    if (!component) {
      throw createError('Component not found', 404);
    }
    
    // Validate data against field schema
    const validation = validateDataAgainstSchema(validatedData.data, component.fieldSchema);
    if (!validation.valid) {
      throw createError(`Validation failed: ${validation.errors.join(', ')}`, 400);
    }
    
    const data = await ComponentData.create({
      componentId: id,
      data: validatedData.data,
    });
    
    res.status(201).json({
      success: true,
      data,
    });
  }),

  // Insert bulk records
  insertBulk: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const validatedData = bulkComponentDataSchema.parse(req.body);
    
    const component = await Component.findOne({ componentId: id });
    if (!component) {
      throw createError('Component not found', 404);
    }
    
    // Validate all records
    const errors: string[] = [];
    for (let i = 0; i < validatedData.data.length; i++) {
      const validation = validateDataAgainstSchema(validatedData.data[i], component.fieldSchema);
      if (!validation.valid) {
        errors.push(`Record ${i + 1}: ${validation.errors.join(', ')}`);
      }
    }
    
    if (errors.length > 0) {
      throw createError(`Validation failed:\n${errors.join('\n')}`, 400);
    }
    
    const records = validatedData.data.map(d => ({
      componentId: id,
      data: d,
    }));
    
    const inserted = await ComponentData.insertMany(records);
    
    res.status(201).json({
      success: true,
      data: inserted,
      count: inserted.length,
    });
  }),

  // Get data with filtering, sorting, pagination
  getData: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { 
      page = 1, 
      limit = 100, 
      sort = '-createdAt',
      filter,
    } = req.query;
    
    const component = await Component.findOne({ componentId: id });
    if (!component) {
      throw createError('Component not found', 404);
    }
    
    let query: any = { componentId: id };
    
    // Apply filters
    if (filter) {
      try {
        const filterObj = JSON.parse(filter as string);
        Object.keys(filterObj).forEach(key => {
          query[`data.${key}`] = filterObj[key];
        });
      } catch (error) {
        throw createError('Invalid filter format', 400);
      }
    }
    
    const data = await ComponentData.find(query)
      .sort(sort as string)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .lean();
    
    const total = await ComponentData.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  }),

  // Update record
  updateOne: asyncHandler(async (req: Request, res: Response) => {
    const { id, recordId } = req.params;
    const validatedData = componentDataSchema.parse(req.body);
    
    const component = await Component.findOne({ componentId: id });
    if (!component) {
      throw createError('Component not found', 404);
    }
    
    // Validate data
    const validation = validateDataAgainstSchema(validatedData.data, component.fieldSchema);
    if (!validation.valid) {
      throw createError(`Validation failed: ${validation.errors.join(', ')}`, 400);
    }
    
    const data = await ComponentData.findByIdAndUpdate(
      recordId,
      { data: validatedData.data },
      { new: true }
    );
    
    if (!data) {
      throw createError('Record not found', 404);
    }
    
    res.status(200).json({
      success: true,
      data,
    });
  }),

  // Delete record
  deleteOne: asyncHandler(async (req: Request, res: Response) => {
    const { recordId } = req.params;
    
    const data = await ComponentData.findByIdAndDelete(recordId);
    if (!data) {
      throw createError('Record not found', 404);
    }
    
    res.status(200).json({
      success: true,
      message: 'Record deleted successfully',
    });
  }),

  // Aggregate data
  aggregate: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { field, operation = 'count' } = req.query;
    
    const component = await Component.findOne({ componentId: id });
    if (!component) {
      throw createError('Component not found', 404);
    }
    
    let pipeline: any[] = [{ $match: { componentId: id } }];
    
    switch (operation) {
      case 'count':
        pipeline.push({ $count: 'total' });
        break;
      case 'sum':
        if (!field) throw createError('Field required for sum operation', 400);
        pipeline.push({
          $group: {
            _id: null,
            total: { $sum: `$data.${field}` },
          },
        });
        break;
      case 'avg':
        if (!field) throw createError('Field required for avg operation', 400);
        pipeline.push({
          $group: {
            _id: null,
            average: { $avg: `$data.${field}` },
          },
        });
        break;
      case 'min':
        if (!field) throw createError('Field required for min operation', 400);
        pipeline.push({
          $group: {
            _id: null,
            minimum: { $min: `$data.${field}` },
          },
        });
        break;
      case 'max':
        if (!field) throw createError('Field required for max operation', 400);
        pipeline.push({
          $group: {
            _id: null,
            maximum: { $max: `$data.${field}` },
          },
        });
        break;
      default:
        throw createError('Invalid operation', 400);
    }
    
    const result = await ComponentData.aggregate(pipeline);
    
    res.status(200).json({
      success: true,
      data: result[0] || {},
    });
  }),
};
