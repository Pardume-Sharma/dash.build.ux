import mongoose, { Schema } from 'mongoose';
import { IVersion } from '../types/dashboard.types';

const VersionSchema = new Schema<IVersion>({
  dashboardSlug: { 
    type: String, 
    required: true, 
    index: true,
    ref: 'Dashboard'
  },
  version: { type: Number, required: true },
  snapshot: {
    dashboard: { type: Schema.Types.Mixed, required: true },
    components: [{ type: Schema.Types.Mixed }],
  },
  createdBy: { type: String, required: true },
  description: { type: String, trim: true },
}, {
  timestamps: true,
});

VersionSchema.index({ dashboardSlug: 1, version: -1 });

export const Version = mongoose.model<IVersion>('Version', VersionSchema);
