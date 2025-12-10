import { Router } from 'express';
import { nanoid } from 'nanoid';
import { asyncHandler } from '../utils/asyncHandler';
import { Dashboard } from '../models/Dashboard.model';
import { Component } from '../models/Component.model';
import { ComponentData } from '../models/ComponentData.model';
import { authenticate, requirePermission } from '../middleware/auth';

const router = Router();

// Template for a complete dashboard with all component types
const COMPLETE_DASHBOARD_TEMPLATE = {
  name: 'Complete Analytics Dashboard',
  slug: 'complete-analytics-dashboard',
  description: 'A comprehensive dashboard showcasing all available component types with sample data',
  components: [
    // Row 1: Metric Cards
    {
      name: 'Total Revenue',
      type: 'metric-card',
      position: { x: 0, y: 0, w: 3, h: 2 },
      config: { icon: '💰', trend: 'up', trendValue: 12.5 },
      data: [{ value: 125000, label: 'Revenue' }]
    },
    {
      name: 'Active Users',
      type: 'metric-card',
      position: { x: 3, y: 0, w: 3, h: 2 },
      config: { icon: '👥', trend: 'up', trendValue: 8.3 },
      data: [{ value: 45230, label: 'Users' }]
    },
    {
      name: 'Conversion Rate',
      type: 'metric-card',
      position: { x: 6, y: 0, w: 3, h: 2 },
      config: { icon: '📈', trend: 'up', trendValue: 3.2 },
      data: [{ value: 24.8, label: 'Rate', suffix: '%' }]
    },
    {
      name: 'Avg Response Time',
      type: 'metric-card',
      position: { x: 9, y: 0, w: 3, h: 2 },
      config: { icon: '⚡', trend: 'down', trendValue: 15.2 },
      data: [{ value: 245, label: 'Time', suffix: 'ms' }]
    },
    
    // Row 2: Charts
    {
      name: 'Revenue Trend',
      type: 'line-chart',
      position: { x: 0, y: 2, w: 6, h: 4 },
      config: { xAxisKey: 'month', yAxisKey: 'revenue', color: '#06b6d4' },
      data: [
        { month: 'Jan', revenue: 45000 },
        { month: 'Feb', revenue: 52000 },
        { month: 'Mar', revenue: 48000 },
        { month: 'Apr', revenue: 61000 },
        { month: 'May', revenue: 55000 },
        { month: 'Jun', revenue: 67000 }
      ]
    },
    {
      name: 'Sales by Category',
      type: 'bar-chart',
      position: { x: 6, y: 2, w: 6, h: 4 },
      config: { xAxisKey: 'category', yAxisKey: 'sales', color: '#3b82f6' },
      data: [
        { category: 'Electronics', sales: 45000 },
        { category: 'Clothing', sales: 32000 },
        { category: 'Food', sales: 28000 },
        { category: 'Books', sales: 15000 },
        { category: 'Sports', sales: 22000 }
      ]
    },
    
    // Row 3: More Charts
    {
      name: 'Market Share',
      type: 'pie-chart',
      position: { x: 0, y: 6, w: 4, h: 4 },
      config: { nameKey: 'product', valueKey: 'share' },
      data: [
        { product: 'Product A', share: 35 },
        { product: 'Product B', share: 25 },
        { product: 'Product C', share: 20 },
        { product: 'Product D', share: 15 },
        { product: 'Others', share: 5 }
      ]
    },
    {
      name: 'Performance Score',
      type: 'gauge',
      position: { x: 4, y: 6, w: 4, h: 4 },
      config: { min: 0, max: 100, target: 75 },
      data: [{ value: 82 }]
    },
    {
      name: 'Growth Area',
      type: 'area-chart',
      position: { x: 8, y: 6, w: 4, h: 4 },
      config: { xAxisKey: 'quarter', yAxisKey: 'growth', color: '#10b981' },
      data: [
        { quarter: 'Q1', growth: 12 },
        { quarter: 'Q2', growth: 19 },
        { quarter: 'Q3', growth: 15 },
        { quarter: 'Q4', growth: 25 }
      ]
    },
    
    // Row 4: Data Table & Progress
    {
      name: 'Top Opportunities',
      type: 'table',
      position: { x: 0, y: 10, w: 8, h: 4 },
      config: { 
        columns: ['name', 'amount', 'stage', 'probability'],
        sortable: true,
        pageSize: 5
      },
      data: [
        { name: 'Acme Corp Deal', amount: 125000, stage: 'Negotiation', probability: 75 },
        { name: 'TechStart Partnership', amount: 85000, stage: 'Proposal', probability: 60 },
        { name: 'Global Solutions', amount: 200000, stage: 'Closed Won', probability: 100 },
        { name: 'Innovation Labs', amount: 45000, stage: 'Qualification', probability: 40 },
        { name: 'Enterprise Plus', amount: 150000, stage: 'Negotiation', probability: 80 }
      ]
    },
    {
      name: 'Project Completion',
      type: 'progress-bar',
      position: { x: 8, y: 10, w: 4, h: 4 },
      config: { 
        showLabel: true,
        color: 'cyan'
      },
      data: [{ value: 68 }]
    },
    
    // Row 5: Advanced Visualizations
    {
      name: 'Sales Funnel',
      type: 'funnel-chart',
      position: { x: 0, y: 14, w: 4, h: 4 },
      config: { nameKey: 'stage', valueKey: 'count' },
      data: [
        { stage: 'Visitors', count: 10000 },
        { stage: 'Leads', count: 5000 },
        { stage: 'Qualified', count: 2500 },
        { stage: 'Proposals', count: 1000 },
        { stage: 'Closed', count: 400 }
      ]
    },
    {
      name: 'Activity Heatmap',
      type: 'heatmap',
      position: { x: 4, y: 14, w: 4, h: 4 },
      config: { xAxisKey: 'day', yAxisKey: 'hour', valueKey: 'activity' },
      data: [
        { day: 'Mon', hour: '9AM', activity: 45 },
        { day: 'Mon', hour: '12PM', activity: 78 },
        { day: 'Mon', hour: '3PM', activity: 62 },
        { day: 'Tue', hour: '9AM', activity: 52 },
        { day: 'Tue', hour: '12PM', activity: 85 },
        { day: 'Tue', hour: '3PM', activity: 71 }
      ]
    },
    {
      name: 'Revenue Distribution',
      type: 'treemap',
      position: { x: 8, y: 14, w: 4, h: 4 },
      config: { nameKey: 'region', valueKey: 'revenue' },
      data: [
        { region: 'North America', revenue: 450000 },
        { region: 'Europe', revenue: 320000 },
        { region: 'Asia Pacific', revenue: 280000 },
        { region: 'Latin America', revenue: 150000 },
        { region: 'Middle East', revenue: 100000 }
      ]
    },
    
    // Row 6: Timeline & Kanban
    {
      name: 'Project Timeline',
      type: 'timeline',
      position: { x: 0, y: 18, w: 6, h: 4 },
      config: {},
      data: [
        { title: 'Project Kickoff', date: '2024-01-15', description: 'Initial planning meeting' },
        { title: 'Design Phase', date: '2024-02-01', description: 'UI/UX design completion' },
        { title: 'Development Start', date: '2024-02-15', description: 'Begin coding' },
        { title: 'Beta Release', date: '2024-03-30', description: 'Internal testing' },
        { title: 'Launch', date: '2024-04-15', description: 'Public release' }
      ]
    },
    {
      name: 'Task Board',
      type: 'kanban',
      position: { x: 6, y: 18, w: 6, h: 4 },
      config: {},
      data: [
        { id: '1', title: 'Design Homepage', status: 'todo', priority: 'high' },
        { id: '2', title: 'API Integration', status: 'in-progress', priority: 'high' },
        { id: '3', title: 'Write Tests', status: 'in-progress', priority: 'medium' },
        { id: '4', title: 'Deploy to Staging', status: 'done', priority: 'high' },
        { id: '5', title: 'Documentation', status: 'todo', priority: 'low' }
      ]
    },
    
    // Row 7: Content Components
    {
      name: 'Welcome Message',
      type: 'text-block',
      position: { x: 0, y: 22, w: 4, h: 3 },
      config: { fontSize: 'medium', alignment: 'left' },
      data: [{ 
        content: '# Welcome to Analytics Dashboard\n\nThis dashboard provides comprehensive insights into your business metrics, sales performance, and operational efficiency.\n\n**Key Features:**\n- Real-time data updates\n- Interactive visualizations\n- Customizable layouts' 
      }]
    },
    {
      name: 'Company Logo',
      type: 'image',
      position: { x: 4, y: 22, w: 4, h: 3 },
      config: { fit: 'contain' },
      data: [{ 
        url: 'https://via.placeholder.com/400x200/06b6d4/ffffff?text=Company+Logo',
        alt: 'Company Logo',
        caption: 'Your Brand Here'
      }]
    },
    {
      name: 'Event Calendar',
      type: 'calendar',
      position: { x: 8, y: 22, w: 4, h: 3 },
      config: {},
      data: [
        { date: '2024-12-15', title: 'Team Meeting', type: 'meeting' },
        { date: '2024-12-20', title: 'Product Launch', type: 'event' },
        { date: '2024-12-25', title: 'Holiday', type: 'holiday' }
      ]
    },
    
    // Row 8: Advanced Components
    {
      name: 'Scatter Analysis',
      type: 'scatter-plot',
      position: { x: 0, y: 25, w: 4, h: 4 },
      config: { xAxisKey: 'spend', yAxisKey: 'revenue' },
      data: [
        { spend: 1000, revenue: 3500, name: 'Campaign A' },
        { spend: 2000, revenue: 7200, name: 'Campaign B' },
        { spend: 1500, revenue: 5100, name: 'Campaign C' },
        { spend: 3000, revenue: 9800, name: 'Campaign D' },
        { spend: 2500, revenue: 8500, name: 'Campaign E' }
      ]
    },
    {
      name: 'Office Locations',
      type: 'map',
      position: { x: 4, y: 25, w: 4, h: 4 },
      config: { center: { lat: 40.7128, lng: -74.0060 }, zoom: 4 },
      data: [
        { lat: 40.7128, lng: -74.0060, name: 'New York Office', description: 'Headquarters' },
        { lat: 34.0522, lng: -118.2437, name: 'Los Angeles Office', description: 'West Coast Hub' },
        { lat: 41.8781, lng: -87.6298, name: 'Chicago Office', description: 'Midwest Operations' }
      ]
    },
    {
      name: 'Analytics Dashboard',
      type: 'iframe',
      position: { x: 8, y: 25, w: 4, h: 4 },
      config: { allowFullscreen: true },
      data: [{ 
        url: 'https://www.example.com/analytics',
        title: 'External Analytics'
      }]
    },
    
    // Row 9: Custom HTML
    {
      name: 'Custom Widget',
      type: 'custom-html',
      position: { x: 0, y: 29, w: 12, h: 3 },
      config: { sandboxed: true },
      data: [{ 
        html: '<div style="padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; color: white; text-align: center;"><h2 style="margin: 0 0 10px 0;">🎉 Custom HTML Component</h2><p style="margin: 0;">You can embed any HTML, CSS, and JavaScript here for ultimate flexibility!</p></div>'
      }]
    }
  ]
};

/**
 * POST /api/v1/templates/create-from-template
 * Create a complete dashboard from a template
 */
router.post('/create-from-template', asyncHandler(async (req, res) => {
  const requestBody = req.body;
  
  // Support both old format (templateName) and new format (full template object)
  let dashboardName, dashboardSlug, dashboardDescription, componentsToCreate;
  
  if (requestBody.components && typeof requestBody.components === 'object') {
    // New format: full template with components as object
    dashboardName = requestBody.name || 'New Dashboard';
    dashboardSlug = requestBody.slug || `dashboard-${Date.now()}`;
    dashboardDescription = requestBody.description || '';
    
    // Convert components object to array
    componentsToCreate = Object.entries(requestBody.components).map(([name, comp]: [string, any]) => ({
      name,
      type: comp.type,
      position: comp.position,
      config: comp.config || {},
      data: comp.data || []
    }));
  } else {
    // Old format: use predefined template
    const template = COMPLETE_DASHBOARD_TEMPLATE;
    dashboardName = requestBody.customName || template.name;
    dashboardSlug = requestBody.customSlug || `${template.slug}-${Date.now()}`;
    dashboardDescription = template.description;
    componentsToCreate = template.components;
  }
  
  // Check if slug already exists
  const existing = await Dashboard.findOne({ slug: dashboardSlug });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'Dashboard with this slug already exists'
    });
  }
  
  // Create dashboard
  const dashboard = await Dashboard.create({
    name: dashboardName,
    slug: dashboardSlug,
    description: dashboardDescription,
    visibility: 'private',
    tags: ['template'],
    createdBy: requestBody.userId || 'system'
  });
  
  // Create all components
  const createdComponents = [];
  
  for (const comp of componentsToCreate) {
    const componentId = nanoid(10);
    
    const component = await Component.create({
      componentId,
      dashboardSlug: dashboard.slug,
      name: comp.name,
      type: comp.type,
      position: comp.position,
      config: comp.config
    });
    
    // Insert component data if exists
    if (comp.data && comp.data.length > 0) {
      const dataDocuments = comp.data.map((dataPoint: any) => ({
        componentId,
        data: dataPoint
      }));
      await ComponentData.insertMany(dataDocuments);
    }
    
    createdComponents.push({
      componentId: component.componentId,
      name: component.name,
      type: component.type
    });
  }
  
  res.status(201).json({
    success: true,
    message: 'Dashboard created from template successfully',
    data: {
      dashboard,
      componentsCreated: createdComponents.length,
      components: createdComponents
    }
  });
}));

/**
 * GET /api/v1/templates/preview
 * Get template structure without creating
 */
router.get('/preview', (req, res) => {
  res.json({
    success: true,
    data: {
      template: COMPLETE_DASHBOARD_TEMPLATE,
      componentCount: COMPLETE_DASHBOARD_TEMPLATE.components.length,
      componentTypes: [...new Set(COMPLETE_DASHBOARD_TEMPLATE.components.map(c => c.type))]
    }
  });
});

/**
 * GET /api/v1/templates
 * Get all available templates
 */
router.get('/', (req, res) => {
  // Mock templates with proper fallback images
  const templates = [
    {
      templateId: 'complete-analytics',
      name: 'Complete Analytics Dashboard',
      description: 'A comprehensive dashboard with all 20 component types and sample data',
      category: 'analytics',
      thumbnail: '/api/v1/templates/complete-analytics/thumbnail',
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
      thumbnail: '/api/v1/templates/sales-dashboard/thumbnail',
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
      thumbnail: '/api/v1/templates/marketing-dashboard/thumbnail',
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
      thumbnail: '/api/v1/templates/financial-dashboard/thumbnail',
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
      thumbnail: '/api/v1/templates/operations-dashboard/thumbnail',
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
      thumbnail: '/api/v1/templates/hr-dashboard/thumbnail',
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
  
  res.json({
    success: true,
    data: filteredTemplates,
  });
});

/**
 * POST /api/v1/templates/:id/install
 * Install a template (create dashboard from template)
 */
router.post('/:id/install', authenticate, requirePermission('dashboards:write'), asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { slug } = req.body;
  
  if (!slug) {
    return res.status(400).json({
      success: false,
      message: 'Slug is required'
    });
  }
  
  // Check if slug already exists
  const existing = await Dashboard.findOne({ slug });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'Dashboard with this slug already exists'
    });
  }
  
  // Category-specific template configurations
  const templateConfigs: Record<string, any> = {
    'complete-analytics': {
      name: 'Complete Analytics Dashboard',
      description: 'A comprehensive dashboard with all 20 component types and sample data',
      components: COMPLETE_DASHBOARD_TEMPLATE.components
    },
    'sales-dashboard': {
      name: 'Sales Performance Dashboard',
      description: 'Track sales metrics, revenue trends, and team performance',
      components: [
        {
          name: 'Monthly Revenue',
          type: 'metric-card',
          position: { x: 0, y: 0, w: 3, h: 2 },
          config: { icon: '💰', showTrend: true, showIcon: true },
          data: [{ value: 285000, label: 'Monthly Revenue', trend: 'up', trendValue: 18.5 }]
        },
        {
          name: 'Conversion Rate',
          type: 'metric-card',
          position: { x: 3, y: 0, w: 3, h: 2 },
          config: { icon: '📈', showTrend: true, showIcon: true },
          data: [{ value: 32.4, label: 'Conversion Rate', suffix: '%', trend: 'up', trendValue: 5.2 }]
        },
        {
          name: 'Active Deals',
          type: 'metric-card',
          position: { x: 6, y: 0, w: 3, h: 2 },
          config: { icon: '🤝', showTrend: true, showIcon: true },
          data: [{ value: 147, label: 'Active Deals', trend: 'up', trendValue: 12.0 }]
        },
        {
          name: 'Team Performance',
          type: 'metric-card',
          position: { x: 9, y: 0, w: 3, h: 2 },
          config: { icon: '👥', showTrend: true, showIcon: true },
          data: [{ value: 94.2, label: 'Team Score', suffix: '%', trend: 'up', trendValue: 3.1 }]
        },
        {
          name: 'Revenue Trend',
          type: 'line-chart',
          position: { x: 0, y: 2, w: 8, h: 4 },
          config: { showGrid: true, smooth: true, showDots: true },
          data: [
            { month: 'Jan', revenue: 245000, target: 250000 },
            { month: 'Feb', revenue: 268000, target: 260000 },
            { month: 'Mar', revenue: 285000, target: 270000 },
            { month: 'Apr', revenue: 312000, target: 280000 },
            { month: 'May', revenue: 298000, target: 290000 },
            { month: 'Jun', revenue: 335000, target: 300000 }
          ]
        },
        {
          name: 'Sales Funnel',
          type: 'funnel-chart',
          position: { x: 8, y: 2, w: 4, h: 4 },
          config: { showValues: true, showPercentages: true },
          data: [
            { stage: 'Leads', count: 2500 },
            { stage: 'Qualified', count: 1200 },
            { stage: 'Proposal', count: 650 },
            { stage: 'Negotiation', count: 280 },
            { stage: 'Closed Won', count: 147 }
          ]
        },
        {
          name: 'Top Deals',
          type: 'table',
          position: { x: 0, y: 6, w: 8, h: 4 },
          config: { sortable: true, pagination: true, pageSize: 5 },
          data: [
            { company: 'TechCorp Solutions', value: 125000, stage: 'Negotiation', probability: 85, close_date: '2024-12-20' },
            { company: 'Global Industries', value: 89000, stage: 'Proposal', probability: 65, close_date: '2024-12-25' },
            { company: 'Innovation Labs', value: 156000, stage: 'Closed Won', probability: 100, close_date: '2024-12-15' },
            { company: 'StartUp Inc', value: 45000, stage: 'Qualification', probability: 40, close_date: '2025-01-10' },
            { company: 'Enterprise Plus', value: 198000, stage: 'Negotiation', probability: 75, close_date: '2024-12-30' }
          ]
        },
        {
          name: 'Sales Progress',
          type: 'progress-bar',
          position: { x: 8, y: 6, w: 4, h: 4 },
          config: { showLabel: true, color: 'green' },
          data: [{ value: 78 }]
        }
      ]
    },
    'marketing-dashboard': {
      name: 'Marketing Analytics Hub',
      description: 'Track campaign performance, social media metrics, and customer acquisition across all channels',
      components: [
        {
          name: 'Campaign ROI',
          type: 'metric-card',
          position: { x: 0, y: 0, w: 3, h: 2 },
          config: { icon: '📊', showTrend: true, showIcon: true },
          data: [{ value: 425, label: 'Campaign ROI', suffix: '%', trend: 'up', trendValue: 28.3 }]
        },
        {
          name: 'Cost Per Lead',
          type: 'metric-card',
          position: { x: 3, y: 0, w: 3, h: 2 },
          config: { icon: '💸', showTrend: true, showIcon: true },
          data: [{ value: 24.50, label: 'Cost Per Lead', prefix: '$', trend: 'down', trendValue: 15.2 }]
        },
        {
          name: 'Social Engagement',
          type: 'metric-card',
          position: { x: 6, y: 0, w: 3, h: 2 },
          config: { icon: '❤️', showTrend: true, showIcon: true },
          data: [{ value: 8420, label: 'Engagements', trend: 'up', trendValue: 22.1 }]
        },
        {
          name: 'Email Open Rate',
          type: 'metric-card',
          position: { x: 9, y: 0, w: 3, h: 2 },
          config: { icon: '📧', showTrend: true, showIcon: true },
          data: [{ value: 34.8, label: 'Open Rate', suffix: '%', trend: 'up', trendValue: 4.2 }]
        },
        {
          name: 'Channel Performance',
          type: 'bar-chart',
          position: { x: 0, y: 2, w: 6, h: 4 },
          config: { orientation: 'vertical' },
          data: [
            { channel: 'Google Ads', leads: 1250, cost: 28500 },
            { channel: 'Facebook', leads: 890, cost: 18200 },
            { channel: 'LinkedIn', leads: 420, cost: 15600 },
            { channel: 'Email', leads: 680, cost: 4200 },
            { channel: 'Organic', leads: 1580, cost: 0 }
          ]
        },
        {
          name: 'Traffic Sources',
          type: 'pie-chart',
          position: { x: 6, y: 2, w: 6, h: 4 },
          config: { showLabels: true, showLegend: true },
          data: [
            { source: 'Organic Search', visitors: 4250 },
            { source: 'Paid Search', visitors: 2890 },
            { source: 'Social Media', visitors: 1650 },
            { source: 'Email', visitors: 980 },
            { source: 'Direct', visitors: 1420 }
          ]
        }
      ]
    },
    'financial-dashboard': {
      name: 'Financial Overview Dashboard',
      description: 'Financial KPIs, budget tracking, and expense analysis',
      components: [
        {
          name: 'Total Revenue',
          type: 'metric-card',
          position: { x: 0, y: 0, w: 3, h: 2 },
          config: { icon: '💰', trend: 'up', trendValue: 15.2 },
          data: [{ value: 2450000, label: 'Revenue', prefix: '$' }]
        },
        {
          name: 'Net Profit',
          type: 'metric-card',
          position: { x: 3, y: 0, w: 3, h: 2 },
          config: { icon: '📈', trend: 'up', trendValue: 8.7 },
          data: [{ value: 485000, label: 'Profit', prefix: '$' }]
        },
        {
          name: 'Operating Expenses',
          type: 'metric-card',
          position: { x: 6, y: 0, w: 3, h: 2 },
          config: { icon: '📊', trend: 'down', trendValue: 3.2 },
          data: [{ value: 1965000, label: 'Expenses', prefix: '$' }]
        },
        {
          name: 'Cash Flow',
          type: 'metric-card',
          position: { x: 9, y: 0, w: 3, h: 2 },
          config: { icon: '💵', trend: 'up', trendValue: 12.1 },
          data: [{ value: 325000, label: 'Cash Flow', prefix: '$' }]
        },
        {
          name: 'Revenue vs Expenses',
          type: 'area-chart',
          position: { x: 0, y: 2, w: 8, h: 4 },
          config: { xAxisKey: 'month', yAxisKey: 'amount', color: '#f59e0b' },
          data: [
            { month: 'Jan', revenue: 420000, expenses: 380000 },
            { month: 'Feb', revenue: 445000, expenses: 395000 },
            { month: 'Mar', revenue: 398000, expenses: 375000 },
            { month: 'Apr', revenue: 467000, expenses: 410000 }
          ]
        },
        {
          name: 'Budget Allocation',
          type: 'treemap',
          position: { x: 8, y: 2, w: 4, h: 4 },
          config: { nameKey: 'category', valueKey: 'budget' },
          data: [
            { category: 'Marketing', budget: 450000 },
            { category: 'Operations', budget: 680000 },
            { category: 'R&D', budget: 320000 },
            { category: 'Sales', budget: 280000 },
            { category: 'Admin', budget: 235000 }
          ]
        }
      ]
    },
    'operations-dashboard': {
      name: 'Operations Monitoring Dashboard',
      description: 'System health, performance metrics, and operational KPIs',
      components: [
        {
          name: 'System Uptime',
          type: 'metric-card',
          position: { x: 0, y: 0, w: 3, h: 2 },
          config: { icon: '⚡', trend: 'up', trendValue: 0.2 },
          data: [{ value: 99.8, label: 'Uptime', suffix: '%' }]
        },
        {
          name: 'Response Time',
          type: 'metric-card',
          position: { x: 3, y: 0, w: 3, h: 2 },
          config: { icon: '⏱️', trend: 'down', trendValue: 15.3 },
          data: [{ value: 245, label: 'Response', suffix: 'ms' }]
        },
        {
          name: 'Active Users',
          type: 'metric-card',
          position: { x: 6, y: 0, w: 3, h: 2 },
          config: { icon: '👥', trend: 'up', trendValue: 18.7 },
          data: [{ value: 8450, label: 'Users' }]
        },
        {
          name: 'Error Rate',
          type: 'metric-card',
          position: { x: 9, y: 0, w: 3, h: 2 },
          config: { icon: '🚨', trend: 'down', trendValue: 45.2 },
          data: [{ value: 0.12, label: 'Errors', suffix: '%' }]
        },
        {
          name: 'Performance Metrics',
          type: 'line-chart',
          position: { x: 0, y: 2, w: 8, h: 4 },
          config: { xAxisKey: 'time', yAxisKey: 'value', color: '#ef4444' },
          data: [
            { time: '00:00', cpu: 45, memory: 62, disk: 78 },
            { time: '06:00', cpu: 52, memory: 68, disk: 81 },
            { time: '12:00', cpu: 67, memory: 74, disk: 85 },
            { time: '18:00', cpu: 58, memory: 71, disk: 83 }
          ]
        },
        {
          name: 'System Health',
          type: 'gauge',
          position: { x: 8, y: 2, w: 4, h: 4 },
          config: { min: 0, max: 100, target: 90 },
          data: [{ value: 94 }]
        }
      ]
    },
    'hr-dashboard': {
      name: 'HR Analytics Dashboard',
      description: 'Employee metrics, recruitment stats, and HR KPIs',
      components: [
        {
          name: 'Total Employees',
          type: 'metric-card',
          position: { x: 0, y: 0, w: 3, h: 2 },
          config: { icon: '👥', trend: 'up', trendValue: 8.3 },
          data: [{ value: 1247, label: 'Employees' }]
        },
        {
          name: 'New Hires',
          type: 'metric-card',
          position: { x: 3, y: 0, w: 3, h: 2 },
          config: { icon: '🆕', trend: 'up', trendValue: 25.4 },
          data: [{ value: 23, label: 'New Hires' }]
        },
        {
          name: 'Turnover Rate',
          type: 'metric-card',
          position: { x: 6, y: 0, w: 3, h: 2 },
          config: { icon: '🔄', trend: 'down', trendValue: 12.1 },
          data: [{ value: 4.2, label: 'Turnover', suffix: '%' }]
        },
        {
          name: 'Employee Satisfaction',
          type: 'metric-card',
          position: { x: 9, y: 0, w: 3, h: 2 },
          config: { icon: '😊', trend: 'up', trendValue: 6.8 },
          data: [{ value: 8.7, label: 'Satisfaction', suffix: '/10' }]
        },
        {
          name: 'Department Headcount',
          type: 'bar-chart',
          position: { x: 0, y: 2, w: 8, h: 4 },
          config: { xAxisKey: 'department', yAxisKey: 'count', color: '#06b6d4' },
          data: [
            { department: 'Engineering', count: 345 },
            { department: 'Sales', count: 189 },
            { department: 'Marketing', count: 87 },
            { department: 'Operations', count: 156 },
            { department: 'HR', count: 45 }
          ]
        },
        {
          name: 'Recruitment Pipeline',
          type: 'funnel-chart',
          position: { x: 8, y: 2, w: 4, h: 4 },
          config: { nameKey: 'stage', valueKey: 'candidates' },
          data: [
            { stage: 'Applications', candidates: 450 },
            { stage: 'Screening', candidates: 180 },
            { stage: 'Interviews', candidates: 75 },
            { stage: 'Final Round', candidates: 32 },
            { stage: 'Offers', candidates: 23 }
          ]
        }
      ]
    }
  };
  
  const templateConfig = templateConfigs[id] || templateConfigs['complete-analytics'];
  
  // Generate unique dashboard name without timestamp
  const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  const uniqueName = `${templateConfig.name} ${randomSuffix}`;
  
  // Create dashboard
  const dashboard = await Dashboard.create({
    name: uniqueName,
    slug: slug,
    description: templateConfig.description,
    visibility: 'private',
    tags: ['template', id.replace('-dashboard', '')],
    createdBy: req.user!._id.toString()
  });
  
  // Create category-specific components
  const createdComponents = [];
  
  for (const comp of templateConfig.components) {
    const componentId = nanoid(10);
    
    const component = await Component.create({
      componentId,
      dashboardSlug: dashboard.slug,
      name: comp.name,
      type: comp.type,
      position: comp.position,
      config: comp.config
    });
    
    // Insert component data if exists
    if (comp.data && comp.data.length > 0) {
      const dataDocuments = comp.data.map((dataPoint: any) => ({
        componentId,
        data: dataPoint
      }));
      await ComponentData.insertMany(dataDocuments);
    }
    
    createdComponents.push({
      componentId: component.componentId,
      name: component.name,
      type: component.type
    });
  }
  
  res.status(201).json({
    success: true,
    message: 'Template installed successfully',
    data: {
      dashboard,
      componentsCreated: createdComponents.length,
      components: createdComponents
    }
  });
}));

/**
 * GET /api/v1/templates/:id/thumbnail
 * Get template thumbnail image
 */
router.get('/:id/thumbnail', (req, res) => {
  const { id } = req.params;
  
  // Category colors and icons
  const categoryConfig: Record<string, { color: string; bgColor: string; icon: string }> = {
    'complete-analytics': { color: '#06b6d4', bgColor: '#0891b2', icon: '📊' },
    'sales-dashboard': { color: '#10b981', bgColor: '#059669', icon: '📈' },
    'marketing-dashboard': { color: '#8b5cf6', bgColor: '#7c3aed', icon: '🎯' },
    'financial-dashboard': { color: '#f59e0b', bgColor: '#d97706', icon: '💰' },
    'operations-dashboard': { color: '#ef4444', bgColor: '#dc2626', icon: '⚙️' },
    'hr-dashboard': { color: '#06b6d4', bgColor: '#0891b2', icon: '👥' },
  };
  
  const config = categoryConfig[id] || { color: '#06b6d4', bgColor: '#0891b2', icon: '📊' };
  
  // Generate SVG thumbnail
  const svg = `
    <svg width="400" height="300" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${config.color}"/>
          <stop offset="100%" style="stop-color:${config.bgColor}"/>
        </linearGradient>
      </defs>
      
      <!-- Background -->
      <rect width="400" height="300" fill="url(#bg)"/>
      
      <!-- Grid pattern -->
      <g stroke="rgba(255,255,255,0.1)" stroke-width="1" fill="none">
        <line x1="0" y1="75" x2="400" y2="75"/>
        <line x1="0" y1="150" x2="400" y2="150"/>
        <line x1="0" y1="225" x2="400" y2="225"/>
        <line x1="100" y1="0" x2="100" y2="300"/>
        <line x1="200" y1="0" x2="200" y2="300"/>
        <line x1="300" y1="0" x2="300" y2="300"/>
      </g>
      
      <!-- Dashboard components -->
      <g fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.3)" stroke-width="1">
        <!-- Top row - metrics -->
        <rect x="20" y="20" width="70" height="40" rx="4"/>
        <rect x="110" y="20" width="70" height="40" rx="4"/>
        <rect x="200" y="20" width="70" height="40" rx="4"/>
        <rect x="290" y="20" width="70" height="40" rx="4"/>
        
        <!-- Middle - charts -->
        <rect x="20" y="80" width="160" height="100" rx="4"/>
        <rect x="200" y="80" width="160" height="100" rx="4"/>
        
        <!-- Bottom - table -->
        <rect x="20" y="200" width="240" height="60" rx="4"/>
        <rect x="280" y="200" width="100" height="60" rx="4"/>
      </g>
      
      <!-- Chart elements -->
      <g stroke="rgba(255,255,255,0.6)" stroke-width="2" fill="none">
        <!-- Line chart -->
        <path d="M30 140 L60 120 L90 130 L120 110 L150 125"/>
        <!-- Bar chart -->
        <g fill="rgba(255,255,255,0.4)">
          <rect x="220" y="150" width="15" height="20"/>
          <rect x="240" y="140" width="15" height="30"/>
          <rect x="260" y="145" width="15" height="25"/>
          <rect x="280" y="135" width="15" height="35"/>
        </g>
      </g>
      
      <!-- Category icon -->
      <text x="200" y="160" text-anchor="middle" font-size="48" fill="rgba(255,255,255,0.8)">${config.icon}</text>
      
      <!-- Sparkle effects -->
      <g fill="rgba(255,255,255,0.6)">
        <circle cx="350" cy="50" r="2"/>
        <circle cx="50" cy="250" r="1.5"/>
        <circle cx="320" cy="220" r="1"/>
      </g>
    </svg>
  `;
  
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
  res.send(svg);
});

export default router;
