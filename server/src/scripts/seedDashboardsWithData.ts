import mongoose from 'mongoose';
import { Dashboard } from '../models/Dashboard.model';
import { Component } from '../models/Component.model';
import { ComponentData } from '../models/ComponentData.model';
import { nanoid } from 'nanoid';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dashboard-builder';

async function seedDashboards() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Dashboard.deleteMany({ createdBy: 'seed' });
    await Component.deleteMany({});
    await ComponentData.deleteMany({});
    console.log('Cleared existing seed data');

    // Dashboard 1: Sales Analytics
    const salesDashboard = await Dashboard.create({
      slug: 'sales-analytics-2024',
      name: 'Sales Analytics Dashboard 2024',
      description: 'Comprehensive sales performance tracking with real-time metrics',
      createdBy: 'seed',
      visibility: 'public',
      tags: ['sales', 'analytics', 'revenue', 'performance'],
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
    });

    // Sales Components
    const totalRevenueComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: salesDashboard.slug,
      type: 'metric-card',
      name: 'Total Revenue',
      position: { x: 0, y: 0, w: 3, h: 2 },
      config: { showTrend: true, showIcon: true, icon: 'dollar' },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'value', type: 'number', required: true },
        { name: 'trend', type: 'number', required: false },
        { name: 'period', type: 'string', required: false },
      ],
    });

    await ComponentData.create({
      componentId: totalRevenueComp.componentId,
      data: { value: 2847650, trend: 12.5, period: 'vs last month' },
    });

    const newCustomersComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: salesDashboard.slug,
      type: 'metric-card',
      name: 'New Customers',
      position: { x: 3, y: 0, w: 3, h: 2 },
      config: { showTrend: true, showIcon: true, icon: 'users' },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'value', type: 'number', required: true },
        { name: 'trend', type: 'number', required: false },
      ],
    });

    await ComponentData.create({
      componentId: newCustomersComp.componentId,
      data: { value: 1247, trend: 8.3 },
    });

    const conversionRateComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: salesDashboard.slug,
      type: 'metric-card',
      name: 'Conversion Rate',
      position: { x: 6, y: 0, w: 3, h: 2 },
      config: { showTrend: true, showIcon: true, icon: 'target' },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'value', type: 'number', required: true },
        { name: 'trend', type: 'number', required: false },
      ],
    });

    await ComponentData.create({
      componentId: conversionRateComp.componentId,
      data: { value: 3.8, trend: -0.5 },
    });

    const avgOrderComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: salesDashboard.slug,
      type: 'metric-card',
      name: 'Avg Order Value',
      position: { x: 9, y: 0, w: 3, h: 2 },
      config: { showTrend: true, showIcon: true, icon: 'shopping-cart' },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'value', type: 'number', required: true },
        { name: 'trend', type: 'number', required: false },
      ],
    });

    await ComponentData.create({
      componentId: avgOrderComp.componentId,
      data: { value: 284.50, trend: 5.2 },
    });

    const revenueTrendComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: salesDashboard.slug,
      type: 'line-chart',
      name: 'Revenue Trend (Last 12 Months)',
      position: { x: 0, y: 2, w: 8, h: 4 },
      config: { showDots: true, smooth: true, showGrid: true },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'month', type: 'string', required: true },
        { name: 'revenue', type: 'number', required: true },
        { name: 'target', type: 'number', required: false },
      ],
    });

    const revenueData = [
      { month: 'Jan', revenue: 185000, target: 200000 },
      { month: 'Feb', revenue: 195000, target: 200000 },
      { month: 'Mar', revenue: 225000, target: 220000 },
      { month: 'Apr', revenue: 240000, target: 230000 },
      { month: 'May', revenue: 235000, target: 240000 },
      { month: 'Jun', revenue: 265000, target: 250000 },
      { month: 'Jul', revenue: 280000, target: 260000 },
      { month: 'Aug', revenue: 275000, target: 270000 },
      { month: 'Sep', revenue: 295000, target: 280000 },
      { month: 'Oct', revenue: 310000, target: 290000 },
      { month: 'Nov', revenue: 325000, target: 300000 },
      { month: 'Dec', revenue: 342000, target: 320000 },
    ];

    for (const data of revenueData) {
      await ComponentData.create({
        componentId: revenueTrendComp.componentId,
        data,
      });
    }

    const salesFunnelComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: salesDashboard.slug,
      type: 'funnel-chart',
      name: 'Sales Funnel',
      position: { x: 8, y: 2, w: 4, h: 4 },
      config: { showPercentages: true, showValues: true },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'stage', type: 'string', required: true },
        { name: 'count', type: 'number', required: true },
      ],
    });

    const funnelData = [
      { stage: 'Visitors', count: 45000 },
      { stage: 'Leads', count: 12500 },
      { stage: 'Qualified', count: 5800 },
      { stage: 'Proposals', count: 2400 },
      { stage: 'Closed', count: 1247 },
    ];

    for (const data of funnelData) {
      await ComponentData.create({
        componentId: salesFunnelComp.componentId,
        data,
      });
    }

    const topProductsComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: salesDashboard.slug,
      type: 'bar-chart',
      name: 'Top Products by Revenue',
      position: { x: 0, y: 6, w: 6, h: 4 },
      config: { orientation: 'horizontal', showValues: true },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'product', type: 'string', required: true },
        { name: 'revenue', type: 'number', required: true },
      ],
    });

    const productsData = [
      { product: 'Enterprise Plan', revenue: 485000 },
      { product: 'Professional Plan', revenue: 342000 },
      { product: 'Starter Plan', revenue: 198000 },
      { product: 'Add-ons', revenue: 125000 },
      { product: 'Consulting', revenue: 89000 },
    ];

    for (const data of productsData) {
      await ComponentData.create({
        componentId: topProductsComp.componentId,
        data,
      });
    }

    const regionDistComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: salesDashboard.slug,
      type: 'pie-chart',
      name: 'Revenue by Region',
      position: { x: 6, y: 6, w: 6, h: 4 },
      config: { showLegend: true, showLabels: true, showPercentages: true },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'region', type: 'string', required: true },
        { name: 'revenue', type: 'number', required: true },
      ],
    });

    const regionData = [
      { region: 'North America', revenue: 1250000 },
      { region: 'Europe', revenue: 890000 },
      { region: 'Asia Pacific', revenue: 520000 },
      { region: 'Latin America', revenue: 145000 },
      { region: 'Middle East', revenue: 42650 },
    ];

    for (const data of regionData) {
      await ComponentData.create({
        componentId: regionDistComp.componentId,
        data,
      });
    }

    const recentDealsComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: salesDashboard.slug,
      type: 'table',
      name: 'Recent Deals',
      position: { x: 0, y: 10, w: 12, h: 4 },
      config: { sortable: true, filterable: true, pagination: true, pageSize: 5 },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'company', type: 'string', required: true },
        { name: 'value', type: 'number', required: true },
        { name: 'stage', type: 'string', required: true },
        { name: 'owner', type: 'string', required: true },
        { name: 'closeDate', type: 'date', required: true },
      ],
    });

    const dealsData = [
      { company: 'Acme Corp', value: 125000, stage: 'Closed Won', owner: 'John Smith', closeDate: '2024-12-05' },
      { company: 'TechStart Inc', value: 89000, stage: 'Negotiation', owner: 'Sarah Johnson', closeDate: '2024-12-15' },
      { company: 'Global Solutions', value: 245000, stage: 'Proposal', owner: 'Mike Chen', closeDate: '2024-12-20' },
      { company: 'Innovation Labs', value: 67000, stage: 'Closed Won', owner: 'Emma Davis', closeDate: '2024-12-08' },
      { company: 'Digital Dynamics', value: 156000, stage: 'Negotiation', owner: 'John Smith', closeDate: '2024-12-18' },
      { company: 'Cloud Systems', value: 198000, stage: 'Proposal', owner: 'Sarah Johnson', closeDate: '2024-12-22' },
      { company: 'Data Insights', value: 78000, stage: 'Closed Won', owner: 'Mike Chen', closeDate: '2024-12-10' },
    ];

    for (const data of dealsData) {
      await ComponentData.create({
        componentId: recentDealsComp.componentId,
        data,
      });
    }

    console.log(`✅ Created Sales Dashboard with ${await Component.countDocuments({ dashboardSlug: salesDashboard.slug })} components`);

    // Dashboard 2: Marketing Performance
    const marketingDashboard = await Dashboard.create({
      slug: 'marketing-performance-q4',
      name: 'Marketing Performance Q4 2024',
      description: 'Campaign performance, engagement metrics, and ROI tracking',
      createdBy: 'seed',
      visibility: 'public',
      tags: ['marketing', 'campaigns', 'roi', 'engagement'],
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
    });

    // Marketing metrics
    const impressionsComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: marketingDashboard.slug,
      type: 'metric-card',
      name: 'Total Impressions',
      position: { x: 0, y: 0, w: 3, h: 2 },
      config: { showTrend: true },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'value', type: 'number', required: true },
        { name: 'trend', type: 'number', required: false },
      ],
    });

    await ComponentData.create({
      componentId: impressionsComp.componentId,
      data: { value: 2847650, trend: 15.8 },
    });

    const clicksComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: marketingDashboard.slug,
      type: 'metric-card',
      name: 'Total Clicks',
      position: { x: 3, y: 0, w: 3, h: 2 },
      config: { showTrend: true },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'value', type: 'number', required: true },
        { name: 'trend', type: 'number', required: false },
      ],
    });

    await ComponentData.create({
      componentId: clicksComp.componentId,
      data: { value: 142380, trend: 12.3 },
    });

    const ctrComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: marketingDashboard.slug,
      type: 'metric-card',
      name: 'Click-Through Rate',
      position: { x: 6, y: 0, w: 3, h: 2 },
      config: { showTrend: true },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'value', type: 'number', required: true },
        { name: 'trend', type: 'number', required: false },
      ],
    });

    await ComponentData.create({
      componentId: ctrComp.componentId,
      data: { value: 5.0, trend: -0.3 },
    });

    const roiComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: marketingDashboard.slug,
      type: 'metric-card',
      name: 'ROI',
      position: { x: 9, y: 0, w: 3, h: 2 },
      config: { showTrend: true },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'value', type: 'number', required: true },
        { name: 'trend', type: 'number', required: false },
      ],
    });

    await ComponentData.create({
      componentId: roiComp.componentId,
      data: { value: 285, trend: 18.5 },
    });

    const campaignPerfComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: marketingDashboard.slug,
      type: 'bar-chart',
      name: 'Campaign Performance',
      position: { x: 0, y: 2, w: 8, h: 4 },
      config: { orientation: 'vertical', showValues: true },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'campaign', type: 'string', required: true },
        { name: 'conversions', type: 'number', required: true },
        { name: 'spend', type: 'number', required: false },
      ],
    });

    const campaignData = [
      { campaign: 'Black Friday', conversions: 2847, spend: 45000 },
      { campaign: 'Product Launch', conversions: 1923, spend: 38000 },
      { campaign: 'Email Campaign', conversions: 1456, spend: 12000 },
      { campaign: 'Social Media', conversions: 1234, spend: 28000 },
      { campaign: 'Content Marketing', conversions: 987, spend: 15000 },
    ];

    for (const data of campaignData) {
      await ComponentData.create({
        componentId: campaignPerfComp.componentId,
        data,
      });
    }

    const channelDistComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: marketingDashboard.slug,
      type: 'pie-chart',
      name: 'Budget by Channel',
      position: { x: 8, y: 2, w: 4, h: 4 },
      config: { showLegend: true, showPercentages: true },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'channel', type: 'string', required: true },
        { name: 'spend', type: 'number', required: true },
      ],
    });

    const channelData = [
      { channel: 'Google Ads', spend: 45000 },
      { channel: 'Facebook', spend: 32000 },
      { channel: 'LinkedIn', spend: 28000 },
      { channel: 'Email', spend: 12000 },
      { channel: 'Content', spend: 21000 },
    ];

    for (const data of channelData) {
      await ComponentData.create({
        componentId: channelDistComp.componentId,
        data,
      });
    }

    const engagementComp = await Component.create({
      componentId: nanoid(10),
      dashboardSlug: marketingDashboard.slug,
      type: 'area-chart',
      name: 'Engagement Over Time',
      position: { x: 0, y: 6, w: 12, h: 4 },
      config: { stacked: false, fillOpacity: 0.6 },
      dataSource: { type: 'manual' },
      fieldSchema: [
        { name: 'date', type: 'string', required: true },
        { name: 'likes', type: 'number', required: true },
        { name: 'shares', type: 'number', required: true },
        { name: 'comments', type: 'number', required: true },
      ],
    });

    const engagementData = [
      { date: 'Week 1', likes: 1250, shares: 340, comments: 180 },
      { date: 'Week 2', likes: 1480, shares: 420, comments: 220 },
      { date: 'Week 3', likes: 1680, shares: 510, comments: 280 },
      { date: 'Week 4', likes: 1920, shares: 580, comments: 340 },
      { date: 'Week 5', likes: 2150, shares: 640, comments: 390 },
      { date: 'Week 6', likes: 2380, shares: 720, comments: 450 },
    ];

    for (const data of engagementData) {
      await ComponentData.create({
        componentId: engagementComp.componentId,
        data,
      });
    }

    console.log(`✅ Created Marketing Dashboard with ${await Component.countDocuments({ dashboardSlug: marketingDashboard.slug })} components`);

    console.log('\n🎉 Seeding completed successfully!');
    console.log(`\nDashboards created:`);
    console.log(`- Sales Analytics: http://localhost:3000/dashboard/${salesDashboard.slug}`);
    console.log(`- Marketing Performance: http://localhost:3000/dashboard/${marketingDashboard.slug}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding dashboards:', error);
    process.exit(1);
  }
}

seedDashboards();
