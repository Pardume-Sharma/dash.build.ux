import mongoose from 'mongoose';
import { Template } from '../models/Template.model';
import { nanoid } from 'nanoid';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dashboard-builder';

const templates = [
  {
    templateId: nanoid(10),
    name: 'Sales Analytics Dashboard',
    description: 'Track your sales performance with revenue charts, conversion funnels, and team metrics. Perfect for sales teams and managers.',
    category: 'sales',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop',
    dashboardConfig: {
      name: 'Sales Analytics Dashboard',
      description: 'Comprehensive sales performance tracking',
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
      tags: ['sales', 'analytics', 'revenue'],
      visibility: 'public',
    },
    components: [
      {
        type: 'metric-card',
        name: 'Total Revenue',
        position: { x: 0, y: 0, w: 3, h: 2 },
        config: { showTrend: true, showIcon: true },
        dataSource: { type: 'manual' },
        fieldSchema: [
          { name: 'value', type: 'number', required: true },
          { name: 'trend', type: 'number', required: false },
        ],
      },
      {
        type: 'line-chart',
        name: 'Revenue Trend',
        position: { x: 3, y: 0, w: 6, h: 4 },
        config: { showDots: true, smooth: true },
        dataSource: { type: 'manual' },
        fieldSchema: [
          { name: 'month', type: 'string', required: true },
          { name: 'revenue', type: 'number', required: true },
        ],
      },
      {
        type: 'funnel-chart',
        name: 'Sales Funnel',
        position: { x: 9, y: 0, w: 3, h: 4 },
        config: { showPercentages: true },
        dataSource: { type: 'manual' },
        fieldSchema: [
          { name: 'stage', type: 'string', required: true },
          { name: 'count', type: 'number', required: true },
        ],
      },
    ],
    sampleData: {},
    rating: 4.8,
    downloads: 1247,
    createdBy: 'system',
  },
  {
    templateId: nanoid(10),
    name: 'Marketing Campaign Tracker',
    description: 'Monitor campaign performance, engagement metrics, and ROI. Ideal for marketing teams and digital marketers.',
    category: 'marketing',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
    dashboardConfig: {
      name: 'Marketing Campaign Tracker',
      description: 'Track all your marketing campaigns in one place',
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
      tags: ['marketing', 'campaigns', 'analytics'],
      visibility: 'public',
    },
    components: [
      {
        type: 'metric-card',
        name: 'Total Impressions',
        position: { x: 0, y: 0, w: 3, h: 2 },
        config: { showTrend: true },
        dataSource: { type: 'manual' },
        fieldSchema: [{ name: 'value', type: 'number', required: true }],
      },
      {
        type: 'bar-chart',
        name: 'Campaign Performance',
        position: { x: 3, y: 0, w: 6, h: 4 },
        config: { orientation: 'vertical' },
        dataSource: { type: 'manual' },
        fieldSchema: [
          { name: 'campaign', type: 'string', required: true },
          { name: 'conversions', type: 'number', required: true },
        ],
      },
      {
        type: 'pie-chart',
        name: 'Channel Distribution',
        position: { x: 9, y: 0, w: 3, h: 4 },
        config: { showLegend: true },
        dataSource: { type: 'manual' },
        fieldSchema: [
          { name: 'channel', type: 'string', required: true },
          { name: 'spend', type: 'number', required: true },
        ],
      },
    ],
    sampleData: {},
    rating: 4.6,
    downloads: 892,
    createdBy: 'system',
  },
  {
    templateId: nanoid(10),
    name: 'Financial Overview',
    description: 'Complete financial dashboard with P&L, cash flow, and expense tracking. Built for finance teams and CFOs.',
    category: 'finance',
    thumbnail: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&h=600&fit=crop',
    dashboardConfig: {
      name: 'Financial Overview',
      description: 'Comprehensive financial metrics and reporting',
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
      tags: ['finance', 'accounting', 'reporting'],
      visibility: 'public',
    },
    components: [
      {
        type: 'metric-card',
        name: 'Net Profit',
        position: { x: 0, y: 0, w: 3, h: 2 },
        config: { showTrend: true },
        dataSource: { type: 'manual' },
        fieldSchema: [{ name: 'value', type: 'number', required: true }],
      },
      {
        type: 'area-chart',
        name: 'Cash Flow',
        position: { x: 3, y: 0, w: 6, h: 4 },
        config: { stacked: false },
        dataSource: { type: 'manual' },
        fieldSchema: [
          { name: 'month', type: 'string', required: true },
          { name: 'inflow', type: 'number', required: true },
          { name: 'outflow', type: 'number', required: true },
        ],
      },
      {
        type: 'table',
        name: 'Expense Breakdown',
        position: { x: 9, y: 0, w: 3, h: 4 },
        config: { sortable: true },
        dataSource: { type: 'manual' },
        fieldSchema: [
          { name: 'category', type: 'string', required: true },
          { name: 'amount', type: 'number', required: true },
        ],
      },
    ],
    sampleData: {},
    rating: 4.9,
    downloads: 1563,
    createdBy: 'system',
  },
  {
    templateId: nanoid(10),
    name: 'Operations Dashboard',
    description: 'Monitor operational KPIs, team productivity, and project status. Perfect for operations managers.',
    category: 'operations',
    thumbnail: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=600&fit=crop',
    dashboardConfig: {
      name: 'Operations Dashboard',
      description: 'Real-time operational metrics and insights',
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
      tags: ['operations', 'productivity', 'kpi'],
      visibility: 'public',
    },
    components: [
      {
        type: 'gauge',
        name: 'Efficiency Score',
        position: { x: 0, y: 0, w: 3, h: 3 },
        config: { min: 0, max: 100 },
        dataSource: { type: 'manual' },
        fieldSchema: [{ name: 'value', type: 'number', required: true }],
      },
      {
        type: 'kanban',
        name: 'Project Status',
        position: { x: 3, y: 0, w: 6, h: 6 },
        config: { columns: ['To Do', 'In Progress', 'Done'] },
        dataSource: { type: 'manual' },
        fieldSchema: [
          { name: 'task', type: 'string', required: true },
          { name: 'status', type: 'string', required: true },
        ],
      },
      {
        type: 'progress-bar',
        name: 'Sprint Progress',
        position: { x: 9, y: 0, w: 3, h: 2 },
        config: { showLabel: true },
        dataSource: { type: 'manual' },
        fieldSchema: [{ name: 'progress', type: 'number', required: true }],
      },
    ],
    sampleData: {},
    rating: 4.7,
    downloads: 734,
    createdBy: 'system',
  },
  {
    templateId: nanoid(10),
    name: 'Customer Analytics',
    description: 'Understand your customers with behavior analytics, retention metrics, and satisfaction scores.',
    category: 'analytics',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop',
    dashboardConfig: {
      name: 'Customer Analytics',
      description: 'Deep dive into customer behavior and metrics',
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
      tags: ['analytics', 'customers', 'retention'],
      visibility: 'public',
    },
    components: [
      {
        type: 'metric-card',
        name: 'Active Users',
        position: { x: 0, y: 0, w: 3, h: 2 },
        config: { showTrend: true },
        dataSource: { type: 'manual' },
        fieldSchema: [{ name: 'value', type: 'number', required: true }],
      },
      {
        type: 'heatmap',
        name: 'User Activity',
        position: { x: 3, y: 0, w: 6, h: 4 },
        config: { colorScheme: 'blue' },
        dataSource: { type: 'manual' },
        fieldSchema: [
          { name: 'day', type: 'string', required: true },
          { name: 'hour', type: 'number', required: true },
          { name: 'activity', type: 'number', required: true },
        ],
      },
      {
        type: 'scatter-plot',
        name: 'Customer Segments',
        position: { x: 9, y: 0, w: 3, h: 4 },
        config: { showTrendline: false },
        dataSource: { type: 'manual' },
        fieldSchema: [
          { name: 'value', type: 'number', required: true },
          { name: 'frequency', type: 'number', required: true },
        ],
      },
    ],
    sampleData: {},
    rating: 4.5,
    downloads: 621,
    createdBy: 'system',
  },
  {
    templateId: nanoid(10),
    name: 'Executive Summary',
    description: 'High-level overview for executives with key metrics, trends, and strategic insights.',
    category: 'analytics',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
    dashboardConfig: {
      name: 'Executive Summary',
      description: 'Strategic overview for leadership',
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
      tags: ['executive', 'summary', 'kpi'],
      visibility: 'public',
    },
    components: [
      {
        type: 'metric-card',
        name: 'Revenue',
        position: { x: 0, y: 0, w: 2, h: 2 },
        config: { showTrend: true },
        dataSource: { type: 'manual' },
        fieldSchema: [{ name: 'value', type: 'number', required: true }],
      },
      {
        type: 'metric-card',
        name: 'Growth',
        position: { x: 2, y: 0, w: 2, h: 2 },
        config: { showTrend: true },
        dataSource: { type: 'manual' },
        fieldSchema: [{ name: 'value', type: 'number', required: true }],
      },
      {
        type: 'line-chart',
        name: 'Key Metrics Trend',
        position: { x: 4, y: 0, w: 8, h: 4 },
        config: { showDots: true },
        dataSource: { type: 'manual' },
        fieldSchema: [
          { name: 'period', type: 'string', required: true },
          { name: 'metric', type: 'number', required: true },
        ],
      },
    ],
    sampleData: {},
    rating: 4.9,
    downloads: 2103,
    createdBy: 'system',
  },
];

async function seedTemplates() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing templates
    await Template.deleteMany({ createdBy: 'system' });
    console.log('Cleared existing system templates');

    // Insert new templates
    await Template.insertMany(templates);
    console.log(`Inserted ${templates.length} templates`);

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding templates:', error);
    process.exit(1);
  }
}

seedTemplates();
