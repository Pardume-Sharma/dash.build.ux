import mongoose, { Schema } from 'mongoose';
import { IDashboard } from '../types/dashboard.types';

const ThemeSettingsSchema = new Schema({
  mode: { type: String, enum: ['light', 'dark', 'custom'], default: 'light' },
  primaryColor: { type: String, default: '#3b82f6' },
  secondaryColor: { type: String, default: '#8b5cf6' },
  backgroundColor: { type: String, default: '#ffffff' },
  textColor: { type: String, default: '#1f2937' },
  fontFamily: { type: String, default: 'Inter' },
  fontSize: { type: Number, default: 14 },
  spacing: { type: Number, default: 16 },
  borderRadius: { type: Number, default: 8 },
}, { _id: false });

const ResponsiveBreakpointSchema = new Schema({
  breakpoint: { type: String, enum: ['mobile', 'tablet', 'desktop'], required: true },
  cols: { type: Number, required: true },
  layouts: [{ type: Schema.Types.Mixed }],
}, { _id: false });

const DashboardSchema = new Schema<IDashboard>({
  slug: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true,
    lowercase: true,
    trim: true,
  },
  isSystemDashboard: {
    type: Boolean,
    default: false,
    index: true
  },
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  thumbnail: { type: String },
  theme: { type: ThemeSettingsSchema, default: () => ({}) },
  visibility: { 
    type: String, 
    enum: ['public', 'private', 'password-protected'], 
    default: 'private' 
  },
  password: { type: String, select: false },
  tags: [{ type: String, trim: true }],
  refreshInterval: { type: Number },
  exportPermissions: {
    allowPDF: { type: Boolean, default: true },
    allowPNG: { type: Boolean, default: true },
    allowCSV: { type: Boolean, default: true },
  },
  responsiveBreakpoints: [ResponsiveBreakpointSchema],
  collaborators: [{
    userId: { type: String, required: true },
    role: { type: String, enum: ['viewer', 'editor', 'admin'], default: 'viewer' },
    addedAt: { type: Date, default: Date.now },
  }],
  createdBy: { type: String, required: true },
  version: { type: Number, default: 1 },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Indexes for performance
DashboardSchema.index({ createdBy: 1, createdAt: -1 });
DashboardSchema.index({ tags: 1 });
DashboardSchema.index({ visibility: 1 });

// Virtual for components
DashboardSchema.virtual('components', {
  ref: 'Component',
  localField: 'slug',
  foreignField: 'dashboardSlug',
});

export const Dashboard = mongoose.model<IDashboard>('Dashboard', DashboardSchema);
