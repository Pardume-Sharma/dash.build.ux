import mongoose, { Schema } from 'mongoose';
import { IComponent } from '../types/dashboard.types';

const FieldDefinitionSchema = new Schema({
  name: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['string', 'number', 'boolean', 'date', 'datetime', 'email', 'url', 'json', 'array', 'object'],
    required: true 
  },
  required: { type: Boolean, default: false },
  defaultValue: { type: Schema.Types.Mixed },
  validation: {
    min: { type: Number },
    max: { type: Number },
    pattern: { type: String },
    enum: [{ type: Schema.Types.Mixed }],
  },
  computed: {
    formula: { type: String },
    dependencies: [{ type: String }],
  },
  deprecated: { type: Boolean, default: false },
}, { _id: false });

const GridPositionSchema = new Schema({
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  w: { type: Number, required: true },
  h: { type: Number, required: true },
  minW: { type: Number },
  minH: { type: Number },
  maxW: { type: Number },
  maxH: { type: Number },
  static: { type: Boolean, default: false },
}, { _id: false });

const ComponentSchema = new Schema<IComponent>({
  componentId: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true 
  },
  dashboardSlug: { 
    type: String, 
    required: true, 
    index: true,
    ref: 'Dashboard' 
  },
  type: { 
    type: String, 
    required: true,
    enum: [
      'pie-chart', 'bar-chart', 'line-chart', 'area-chart', 'scatter-plot',
      'table', 'metric-card', 'text-block', 'image', 'iframe',
      'gauge', 'heatmap', 'treemap', 'funnel-chart', 'progress-bar',
      'timeline', 'calendar', 'kanban', 'map', 'custom-html'
    ]
  },
  name: { type: String, required: true, trim: true },
  position: { type: GridPositionSchema, required: true },
  config: { type: Schema.Types.Mixed, default: {} },
  dataSource: {
    type: { 
      type: String, 
      enum: ['manual', 'rest-api', 'webhook', 'csv-upload', 'real-time-stream'],
      default: 'manual'
    },
    config: { type: Schema.Types.Mixed },
  },
  fieldSchema: [FieldDefinitionSchema],
  styling: { type: Schema.Types.Mixed, default: {} },
  conditionalVisibility: [{
    field: { type: String },
    operator: { type: String },
    value: { type: Schema.Types.Mixed },
  }],
}, {
  timestamps: true,
});

// Indexes
ComponentSchema.index({ dashboardSlug: 1, createdAt: -1 });
ComponentSchema.index({ type: 1 });

export const Component = mongoose.model<IComponent>('Component', ComponentSchema);
