import { Request, Response } from 'express';
import { nanoid } from 'nanoid';
import { asyncHandler } from '../utils/asyncHandler';
import { createError } from '../middleware/errorHandler';
import { Dashboard } from '../models/Dashboard.model';
import { Component } from '../models/Component.model';
import { ComponentData } from '../models/ComponentData.model';

export const templateController = {
  // Create dashboard from template
  createFromTemplate: asyncHandler(async (req: Request, res: Response) => {
    const templateData = req.body;
    
    if (!templateData.name || !templateData.slug) {
      throw createError('Template must include name and slug', 400);
    }
    
    // Check if slug already exists
    const existingDashboard = await Dashboard.findOne({ slug: templateData.slug });
    if (existingDashboard) {
      throw createError('Dashboard with this slug already exists', 409);
    }
    
    // Create dashboard
    const dashboard = await Dashboard.create({
      slug: templateData.slug,
      name: templateData.name,
      description: templateData.description || 'Created from template',
      visibility: 'private',
      tags: templateData.tags || ['template'],
      theme: {
        mode: 'dark',
        primaryColor: '#06b6d4',
        secondaryColor: '#3b82f6',
        backgroundColor: '#0a0a0a',
        textColor: '#ffffff',
        fontFamily: 'Inter',
        fontSize: 14,
        spacing: 16,
        borderRadius: 8,
      },
      exportPermissions: {
        allowPDF: true,
        allowPNG: true,
        allowCSV: true,
      },
      responsiveBreakpoints: [],
      collaborators: [],
      createdBy: 'system',
      version: 1,
    });
    
    // Create components if provided
    const createdComponents = [];
    if (templateData.components) {
      for (const [componentName, componentConfig] of Object.entries(templateData.components)) {
        const config = componentConfig as any;
        const component = await Component.create({
          componentId: nanoid(10),
          dashboardSlug: dashboard.slug,
          type: config.type,
          name: componentName,
          position: config.position || { x: 0, y: 0, w: 4, h: 4 },
          config: config.config || {},
          dataSource: { type: 'manual' },
          fieldSchema: [],
          styling: {},
        });
        
        createdComponents.push(component);
        
        // Add sample data if provided
        if (config.data && Array.isArray(config.data)) {
          for (const dataItem of config.data) {
            await ComponentData.create({
              componentId: component.componentId,
              data: dataItem,
            });
          }
        }
      }
    }
    
    res.status(201).json({
      success: true,
      data: {
        dashboard,
        components: createdComponents,
        message: `Dashboard "${dashboard.name}" created successfully with ${createdComponents.length} components`,
      },
    });
  }),

  // Get template preview (mock data for now)
  getPreview: asyncHandler(async (req: Request, res: Response) => {
    // This would normally fetch from a template database
    // For now, return mock preview data
    const mockTemplate = {
      name: "Complete Analytics Dashboard",
      description: "A comprehensive dashboard with all 20 component types",
      components: [
        { name: "Total Revenue", type: "metric-card", data: [{ value: 125000 }] },
        { name: "Active Users", type: "metric-card", data: [{ value: 45230 }] },
        { name: "Conversion Rate", type: "metric-card", data: [{ value: 24.8 }] },
        { name: "Avg Response Time", type: "metric-card", data: [{ value: 245 }] },
        { name: "Revenue Trend", type: "line-chart", data: Array(6).fill({}) },
        { name: "Sales by Category", type: "bar-chart", data: Array(5).fill({}) },
        { name: "Market Share", type: "pie-chart", data: Array(5).fill({}) },
        { name: "Performance Score", type: "gauge", data: [{ value: 82 }] },
        { name: "Growth Area", type: "area-chart", data: Array(4).fill({}) },
        { name: "Top Opportunities", type: "table", data: Array(5).fill({}) },
        { name: "Project Completion", type: "progress-bar", data: [{ value: 68 }] },
        { name: "Sales Funnel", type: "funnel-chart", data: Array(5).fill({}) },
        { name: "Activity Heatmap", type: "heatmap", data: Array(6).fill({}) },
        { name: "Revenue Distribution", type: "treemap", data: Array(5).fill({}) },
        { name: "Project Timeline", type: "timeline", data: Array(5).fill({}) },
        { name: "Task Board", type: "kanban", data: Array(5).fill({}) },
        { name: "Welcome Message", type: "text-block", data: [{}] },
        { name: "Company Logo", type: "image", data: [{}] },
        { name: "Event Calendar", type: "calendar", data: Array(2).fill({}) },
        { name: "Scatter Analysis", type: "scatter-plot", data: Array(3).fill({}) },
        { name: "Office Locations", type: "map", data: Array(2).fill({}) },
        { name: "Analytics Dashboard", type: "iframe", data: [{}] },
        { name: "Custom Widget", type: "custom-html", data: [{}] },
      ]
    };

    const componentTypes = [...new Set(mockTemplate.components.map(c => c.type))];
    
    res.status(200).json({
      success: true,
      data: {
        template: mockTemplate,
        componentCount: mockTemplate.components.length,
        componentTypes,
      },
    });
  }),

  // Get available templates
  getTemplates: asyncHandler(async (req: Request, res: Response) => {
    // Mock templates for now - in production this would come from database
    const templates = [
      {
        templateId: 'complete-analytics',
        name: 'Complete Analytics Dashboard',
        description: 'A comprehensive dashboard with all 20 component types and sample data',
        category: 'analytics',
        thumbnail: 'https://via.placeholder.com/400x300/06b6d4/ffffff?text=Analytics',
        rating: 4.8,
        downloads: 1250,
        createdBy: 'system',
        createdAt: new Date(),
      },
      {
        templateId: 'sales-dashboard',
        name: 'Sales Performance Dashboard',
        description: 'Track sales metrics, revenue trends, and team performance',
        category: 'sales',
        thumbnail: 'https://via.placeholder.com/400x300/10b981/ffffff?text=Sales',
        rating: 4.6,
        downloads: 890,
        createdBy: 'system',
        createdAt: new Date(),
      },
      {
        templateId: 'marketing-dashboard',
        name: 'Marketing Analytics Dashboard',
        description: 'Monitor campaigns, conversions, and customer acquisition',
        category: 'marketing',
        thumbnail: 'https://via.placeholder.com/400x300/8b5cf6/ffffff?text=Marketing',
        rating: 4.7,
        downloads: 675,
        createdBy: 'system',
        createdAt: new Date(),
      },
      {
        templateId: 'financial-dashboard',
        name: 'Financial Overview Dashboard',
        description: 'Financial KPIs, budget tracking, and expense analysis',
        category: 'finance',
        thumbnail: 'https://via.placeholder.com/400x300/f59e0b/ffffff?text=Finance',
        rating: 4.5,
        downloads: 543,
        createdBy: 'system',
        createdAt: new Date(),
      },
      {
        templateId: 'operations-dashboard',
        name: 'Operations Monitoring Dashboard',
        description: 'System health, performance metrics, and operational KPIs',
        category: 'operations',
        thumbnail: 'https://via.placeholder.com/400x300/ef4444/ffffff?text=Operations',
        rating: 4.4,
        downloads: 432,
        createdBy: 'system',
        createdAt: new Date(),
      },
      {
        templateId: 'hr-dashboard',
        name: 'HR Analytics Dashboard',
        description: 'Employee metrics, recruitment stats, and HR KPIs',
        category: 'hr',
        thumbnail: 'https://via.placeholder.com/400x300/06b6d4/ffffff?text=HR',
        rating: 4.3,
        downloads: 321,
        createdBy: 'system',
        createdAt: new Date(),
      },
    ];

    const { category, sort = '-downloads', limit = 20 } = req.query;
    
    let filteredTemplates = templates;
    
    // Filter by category
    if (category) {
      filteredTemplates = templates.filter(t => t.category === category);
    }
    
    // Sort templates
    if (sort === '-downloads') {
      filteredTemplates.sort((a, b) => b.downloads - a.downloads);
    } else if (sort === '-rating') {
      filteredTemplates.sort((a, b) => b.rating - a.rating);
    } else if (sort === '-createdAt') {
      filteredTemplates.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    
    // Limit results
    filteredTemplates = filteredTemplates.slice(0, Number(limit));
    
    res.status(200).json({
      success: true,
      data: filteredTemplates,
    });
  }),

  // Install template (create dashboard from template by ID)
  installTemplate: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { slug } = req.body;
    
    if (!slug) {
      throw createError('Slug is required', 400);
    }
    
    // Check if slug already exists
    const existingDashboard = await Dashboard.findOne({ slug });
    if (existingDashboard) {
      throw createError('Dashboard with this slug already exists', 409);
    }
    
    // Get template configuration
    const templateConfigs: Record<string, any> = {
      'complete-analytics': {
        name: "Complete Analytics Dashboard",
        description: "A comprehensive dashboard with all 20 component types",
        tags: ["analytics", "complete", "template"],
        components: {
          "Total Revenue": {
            type: "metric-card",
            position: { x: 0, y: 0, w: 3, h: 2 },
            config: { showTrend: true, showIcon: true },
            data: [{ value: 125000, trend: 12.5, period: "vs last month" }]
          },
          "Active Users": {
            type: "metric-card",
            position: { x: 3, y: 0, w: 3, h: 2 },
            config: { showTrend: true, showIcon: true },
            data: [{ value: 45230, trend: 8.3, period: "vs last month" }]
          },
          "Revenue Trend": {
            type: "line-chart",
            position: { x: 0, y: 2, w: 6, h: 4 },
            config: { showGrid: true, smooth: true },
            data: [
              { month: "Jan", revenue: 45000 },
              { month: "Feb", revenue: 52000 },
              { month: "Mar", revenue: 48000 },
              { month: "Apr", revenue: 61000 },
              { month: "May", revenue: 55000 },
              { month: "Jun", revenue: 67000 }
            ]
          }
        }
      },
      'sales-dashboard': {
        name: "Sales Performance Dashboard",
        description: "Track sales metrics, revenue trends, and team performance",
        tags: ["sales", "performance", "revenue"],
        components: {
          "Monthly Revenue": {
            type: "metric-card",
            position: { x: 0, y: 0, w: 3, h: 2 },
            config: { showTrend: true, showIcon: true },
            data: [{ value: 285000, trend: 18.5, period: "vs last month" }]
          }
        }
      }
    };
    
    const templateConfig = templateConfigs[id];
    if (!templateConfig) {
      throw createError('Template not found', 404);
    }
    
    // Create dashboard from template
    const dashboard = await Dashboard.create({
      slug,
      name: templateConfig.name,
      description: templateConfig.description,
      visibility: 'private',
      tags: templateConfig.tags || ['template'],
      theme: {
        mode: 'dark',
        primaryColor: '#06b6d4',
        secondaryColor: '#3b82f6',
        backgroundColor: '#0a0a0a',
        textColor: '#ffffff',
        fontFamily: 'Inter',
        fontSize: 14,
        spacing: 16,
        borderRadius: 8,
      },
      exportPermissions: {
        allowPDF: true,
        allowPNG: true,
        allowCSV: true,
      },
      responsiveBreakpoints: [],
      collaborators: [],
      createdBy: 'system',
      version: 1,
    });
    
    // Create components
    const createdComponents = [];
    if (templateConfig.components) {
      for (const [componentName, componentConfig] of Object.entries(templateConfig.components)) {
        const config = componentConfig as any;
        const component = await Component.create({
          componentId: nanoid(10),
          dashboardSlug: dashboard.slug,
          type: config.type,
          name: componentName,
          position: config.position || { x: 0, y: 0, w: 4, h: 4 },
          config: config.config || {},
          dataSource: { type: 'manual' },
          fieldSchema: [],
          styling: {},
        });
        
        createdComponents.push(component);
        
        // Add sample data if provided
        if (config.data && Array.isArray(config.data)) {
          for (const dataItem of config.data) {
            await ComponentData.create({
              componentId: component.componentId,
              data: dataItem,
            });
          }
        }
      }
    }
    
    res.status(201).json({
      success: true,
      data: {
        dashboard,
        components: createdComponents,
      },
    });
  }),

  // Get template by ID
  getTemplateById: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    // Mock template data - in production this would come from database
    const templateConfigs: Record<string, any> = {
      'complete-analytics': {
        name: "Complete Analytics Dashboard",
        slug: "complete-analytics-dashboard",
        description: "A comprehensive dashboard with all 20 component types",
        tags: ["analytics", "complete", "template"],
        components: {
          "Total Revenue": {
            type: "metric-card",
            position: { x: 0, y: 0, w: 3, h: 2 },
            config: { showTrend: true, showIcon: true },
            data: [{ value: 125000, trend: 12.5, period: "vs last month" }]
          },
          "Active Users": {
            type: "metric-card",
            position: { x: 3, y: 0, w: 3, h: 2 },
            config: { showTrend: true, showIcon: true },
            data: [{ value: 45230, trend: 8.3, period: "vs last month" }]
          },
          "Conversion Rate": {
            type: "metric-card",
            position: { x: 6, y: 0, w: 3, h: 2 },
            config: { showTrend: true, showIcon: true },
            data: [{ value: 24.8, trend: 3.2, period: "vs last month" }]
          },
          "Response Time": {
            type: "metric-card",
            position: { x: 9, y: 0, w: 3, h: 2 },
            config: { showTrend: true, showIcon: true },
            data: [{ value: 245, trend: -15.2, period: "vs last month" }]
          },
          "Revenue Trend": {
            type: "line-chart",
            position: { x: 0, y: 2, w: 6, h: 4 },
            config: { showGrid: true, smooth: true },
            data: [
              { month: "Jan", revenue: 45000 },
              { month: "Feb", revenue: 52000 },
              { month: "Mar", revenue: 48000 },
              { month: "Apr", revenue: 61000 },
              { month: "May", revenue: 55000 },
              { month: "Jun", revenue: 67000 }
            ]
          },
          "Sales by Category": {
            type: "bar-chart",
            position: { x: 6, y: 2, w: 6, h: 4 },
            config: { orientation: "vertical" },
            data: [
              { category: "Electronics", sales: 45000 },
              { category: "Clothing", sales: 32000 },
              { category: "Food", sales: 28000 },
              { category: "Books", sales: 15000 },
              { category: "Sports", sales: 22000 }
            ]
          },
          "Market Share": {
            type: "pie-chart",
            position: { x: 0, y: 6, w: 4, h: 4 },
            config: { showLabels: true },
            data: [
              { product: "Product A", share: 35 },
              { product: "Product B", share: 25 },
              { product: "Product C", share: 20 },
              { product: "Product D", share: 15 },
              { product: "Others", share: 5 }
            ]
          },
          "Performance Score": {
            type: "gauge",
            position: { x: 4, y: 6, w: 4, h: 4 },
            config: { min: 0, max: 100 },
            data: [{ value: 82 }]
          },
          "Growth Trend": {
            type: "area-chart",
            position: { x: 8, y: 6, w: 4, h: 4 },
            config: { stacked: false },
            data: [
              { quarter: "Q1", growth: 12 },
              { quarter: "Q2", growth: 19 },
              { quarter: "Q3", growth: 15 },
              { quarter: "Q4", growth: 25 }
            ]
          },
          "Top Opportunities": {
            type: "table",
            position: { x: 0, y: 10, w: 8, h: 4 },
            config: { sortable: true, pagination: true },
            data: [
              { name: "Acme Corp Deal", amount: 125000, stage: "Negotiation", probability: 75 },
              { name: "TechStart Partnership", amount: 85000, stage: "Proposal", probability: 60 },
              { name: "Global Solutions", amount: 200000, stage: "Closed Won", probability: 100 },
              { name: "Innovation Labs", amount: 45000, stage: "Qualification", probability: 40 },
              { name: "Enterprise Plus", amount: 150000, stage: "Negotiation", probability: 80 }
            ]
          },
          "Project Progress": {
            type: "progress-bar",
            position: { x: 8, y: 10, w: 4, h: 4 },
            config: { showLabel: true },
            data: [{ value: 68, label: "Project Completion" }]
          }
        }
      },
      'sales-dashboard': {
        name: "Sales Performance Dashboard",
        slug: "sales-performance-dashboard",
        description: "Track sales metrics, revenue trends, and team performance",
        tags: ["sales", "performance", "revenue"],
        components: {
          "Monthly Revenue": {
            type: "metric-card",
            position: { x: 0, y: 0, w: 3, h: 2 },
            config: { showTrend: true, showIcon: true },
            data: [{ value: 285000, trend: 18.5, period: "vs last month" }]
          },
          "Deals Closed": {
            type: "metric-card",
            position: { x: 3, y: 0, w: 3, h: 2 },
            config: { showTrend: true, showIcon: true },
            data: [{ value: 47, trend: 12.3, period: "vs last month" }]
          },
          "Conversion Rate": {
            type: "metric-card",
            position: { x: 6, y: 0, w: 3, h: 2 },
            config: { showTrend: true, showIcon: true },
            data: [{ value: 32.1, trend: 5.7, period: "vs last month" }]
          },
          "Avg Deal Size": {
            type: "metric-card",
            position: { x: 9, y: 0, w: 3, h: 2 },
            config: { showTrend: true, showIcon: true },
            data: [{ value: 6064, trend: -2.1, period: "vs last month" }]
          },
          "Sales Pipeline": {
            type: "funnel-chart",
            position: { x: 0, y: 2, w: 6, h: 4 },
            config: { showValues: true },
            data: [
              { stage: "Leads", count: 1200 },
              { stage: "Qualified", count: 480 },
              { stage: "Proposal", count: 240 },
              { stage: "Negotiation", count: 120 },
              { stage: "Closed Won", count: 47 }
            ]
          },
          "Revenue by Month": {
            type: "bar-chart",
            position: { x: 6, y: 2, w: 6, h: 4 },
            config: { orientation: "vertical" },
            data: [
              { month: "Jan", revenue: 245000 },
              { month: "Feb", revenue: 267000 },
              { month: "Mar", revenue: 289000 },
              { month: "Apr", revenue: 312000 },
              { month: "May", revenue: 298000 },
              { month: "Jun", revenue: 285000 }
            ]
          }
        }
      }
    };
    
    const template = templateConfigs[id];
    if (!template) {
      throw createError('Template not found', 404);
    }
    
    res.status(200).json({
      success: true,
      data: template,
    });
  }),
};