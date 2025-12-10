import { z } from 'zod';

export const themeSettingsSchema = z.object({
  mode: z.enum(['light', 'dark', 'custom']).default('light'),
  primaryColor: z.string().default('#3b82f6'),
  secondaryColor: z.string().default('#8b5cf6'),
  backgroundColor: z.string().default('#ffffff'),
  textColor: z.string().default('#1f2937'),
  fontFamily: z.string().default('Inter'),
  fontSize: z.number().min(10).max(24).default(14),
  spacing: z.number().min(0).max(64).default(16),
  borderRadius: z.number().min(0).max(32).default(8),
});

export const createDashboardSchema = z.object({
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  theme: themeSettingsSchema.optional(),
  visibility: z.enum(['public', 'private', 'password-protected']).default('private'),
  password: z.string().min(6).optional(),
  tags: z.array(z.string()).default([]),
  refreshInterval: z.number().min(0).optional(),
});

export const updateDashboardSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  theme: themeSettingsSchema.optional(),
  visibility: z.enum(['public', 'private', 'password-protected']).optional(),
  password: z.string().optional(),
  tags: z.array(z.string()).optional(),
  refreshInterval: z.number().min(0).optional(),
});

export const fieldDefinitionSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['string', 'number', 'boolean', 'date', 'datetime', 'email', 'url', 'json', 'array', 'object']),
  required: z.boolean().default(false),
  defaultValue: z.any().optional(),
  validation: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
    pattern: z.string().optional(),
    enum: z.array(z.any()).optional(),
  }).optional(),
  computed: z.object({
    formula: z.string(),
    dependencies: z.array(z.string()),
  }).optional(),
  deprecated: z.boolean().default(false),
});

export const gridPositionSchema = z.object({
  x: z.number().min(0),
  y: z.number().min(0),
  w: z.number().min(1),
  h: z.number().min(1),
  minW: z.number().optional(),
  minH: z.number().optional(),
  maxW: z.number().optional(),
  maxH: z.number().optional(),
  static: z.boolean().default(false),
});

export const createComponentSchema = z.object({
  type: z.enum([
    'pie-chart', 'bar-chart', 'line-chart', 'area-chart', 'scatter-plot',
    'table', 'metric-card', 'text-block', 'image', 'iframe',
    'gauge', 'heatmap', 'treemap', 'funnel-chart', 'progress-bar',
    'timeline', 'calendar', 'kanban', 'map', 'custom-html'
  ]),
  name: z.string().min(1).max(200),
  position: gridPositionSchema,
  config: z.record(z.string(), z.any()).default({}),
  dataSource: z.object({
    type: z.enum(['manual', 'rest-api', 'webhook', 'csv-upload', 'real-time-stream']).default('manual'),
    config: z.record(z.string(), z.any()).optional(),
  }).default({ type: 'manual' }),
  fieldSchema: z.array(fieldDefinitionSchema).default([]),
  styling: z.record(z.string(), z.any()).default({}),
  conditionalVisibility: z.array(z.object({
    field: z.string(),
    operator: z.string(),
    value: z.any(),
  })).optional(),
});

export const updateComponentSchema = createComponentSchema.partial();

export const componentDataSchema = z.object({
  data: z.record(z.string(), z.any()),
});

export const bulkComponentDataSchema = z.object({
  data: z.array(z.record(z.string(), z.any())),
});
