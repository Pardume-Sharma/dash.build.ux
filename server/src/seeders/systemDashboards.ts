import { Dashboard } from '../models/Dashboard.model';

export const systemDashboards = [
  {
    slug: 'analytics-overview',
    name: 'Analytics Overview',
    description: 'Comprehensive analytics dashboard with key metrics and insights',
    isSystemDashboard: true,
    visibility: 'public',
    createdBy: 'system',
    tags: ['analytics', 'overview', 'metrics'],
    theme: {
      mode: 'dark',
      primaryColor: '#3b82f6',
      secondaryColor: '#8b5cf6'
    },
    components: [
      {
        id: 'total-users',
        type: 'metric',
        title: 'Total Users',
        position: { x: 0, y: 0, w: 3, h: 2 },
        config: { value: 12543, trend: '+12%' }
      },
      {
        id: 'revenue',
        type: 'metric',
        title: 'Revenue',
        position: { x: 3, y: 0, w: 3, h: 2 },
        config: { value: '$45,231', trend: '+8%' }
      },
      {
        id: 'conversion-rate',
        type: 'chart',
        title: 'Conversion Rate',
        position: { x: 0, y: 2, w: 6, h: 4 },
        config: { type: 'line', data: [] }
      }
    ]
  },
  {
    slug: 'sales-dashboard',
    name: 'Sales Dashboard',
    description: 'Track sales performance and revenue metrics',
    isSystemDashboard: true,
    visibility: 'public',
    createdBy: 'system',
    tags: ['sales', 'revenue', 'performance'],
    theme: {
      mode: 'light',
      primaryColor: '#10b981',
      secondaryColor: '#3b82f6'
    },
    components: [
      {
        id: 'monthly-sales',
        type: 'chart',
        title: 'Monthly Sales',
        position: { x: 0, y: 0, w: 6, h: 3 },
        config: { type: 'bar', data: [] }
      },
      {
        id: 'top-products',
        type: 'table',
        title: 'Top Products',
        position: { x: 0, y: 3, w: 6, h: 3 },
        config: { columns: ['Product', 'Sales', 'Revenue'] }
      }
    ]
  },
  {
    slug: 'project-management',
    name: 'Project Management',
    description: 'Monitor project progress and team productivity',
    isSystemDashboard: true,
    visibility: 'public',
    createdBy: 'system',
    tags: ['project', 'management', 'productivity'],
    theme: {
      mode: 'light',
      primaryColor: '#f59e0b',
      secondaryColor: '#ef4444'
    },
    components: [
      {
        id: 'project-status',
        type: 'chart',
        title: 'Project Status',
        position: { x: 0, y: 0, w: 3, h: 3 },
        config: { type: 'pie', data: [] }
      },
      {
        id: 'team-performance',
        type: 'metric',
        title: 'Team Performance',
        position: { x: 3, y: 0, w: 3, h: 3 },
        config: { value: '94%', trend: '+2%' }
      }
    ]
  }
];

export async function seedSystemDashboards() {
  try {
    // Check if system dashboards already exist
    const existingCount = await Dashboard.countDocuments({ isSystemDashboard: true });
    
    if (existingCount === 0) {
      await Dashboard.insertMany(systemDashboards);
      console.log('System dashboards seeded successfully');
    } else {
      console.log('System dashboards already exist');
    }
  } catch (error) {
    console.error('Error seeding system dashboards:', error);
  }
}