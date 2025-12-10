import mongoose, { Schema } from 'mongoose';
import { IComponentData } from '../types/dashboard.types';

const ComponentDataSchema = new Schema<IComponentData>({
  componentId: { 
    type: String, 
    required: true, 
    index: true,
    ref: 'Component'
  },
  data: { 
    type: Schema.Types.Mixed, 
    required: true 
  },
}, {
  timestamps: true,
});

// Compound index for efficient queries
ComponentDataSchema.index({ componentId: 1, createdAt: -1 });

export const ComponentData = mongoose.model<IComponentData>('ComponentData', ComponentDataSchema);
