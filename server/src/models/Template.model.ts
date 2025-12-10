import mongoose, { Schema } from 'mongoose';
import { ITemplate } from '../types/dashboard.types';

const TemplateSchema = new Schema<ITemplate>({
  templateId: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true 
  },
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  category: { type: String, required: true, index: true },
  thumbnail: { type: String },
  dashboardConfig: { type: Schema.Types.Mixed, required: true },
  components: [{ type: Schema.Types.Mixed }],
  sampleData: { type: Schema.Types.Mixed, default: {} },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  downloads: { type: Number, default: 0 },
  createdBy: { type: String, required: true },
}, {
  timestamps: true,
});

TemplateSchema.index({ category: 1, rating: -1 });
TemplateSchema.index({ downloads: -1 });

export const Template = mongoose.model<ITemplate>('Template', TemplateSchema);
