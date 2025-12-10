import mongoose, { Schema, Document } from 'mongoose';
import crypto from 'crypto';

export interface IApiToken {
  tokenId: string;
  name: string;
  hashedToken: string;
  permissions: string[];
  allowedDomains: string[];
  lastUsed?: Date;
  expiresAt?: Date;
  isActive: boolean;
  createdAt: Date;
}

export interface IUser extends Document {
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
  organizationId?: string; // Reference to organization
  role: 'user' | 'admin' | 'developer';
  subscription: {
    plan: 'free' | 'pro' | 'enterprise';
    status: 'active' | 'inactive' | 'cancelled';
    expiresAt?: Date;
  };
  apiTokens: IApiToken[];
  preferences: {
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    defaultDashboardVisibility: 'public' | 'private';
  };
  usage: {
    dashboardsCreated: number;
    apiCallsThisMonth: number;
    storageUsed: number; // in bytes
  };
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Methods
  generateApiToken(name: string, permissions: string[], allowedDomains?: string[]): Promise<{ token: string; tokenData: IApiToken }>;
  revokeApiToken(tokenId: string): Promise<boolean>;
  validateApiToken(token: string): Promise<IApiToken | null>;
  incrementApiUsage(): Promise<void>;
  canCreateDashboard(): boolean;
  canMakeApiCall(): boolean;
}

const ApiTokenSchema = new Schema<IApiToken>({
  tokenId: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  hashedToken: { type: String, required: true },
  permissions: [{ type: String, required: true }],
  allowedDomains: [{ type: String, trim: true }],
  lastUsed: { type: Date },
  expiresAt: { type: Date },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const UserSchema = new Schema<IUser>({
  clerkId: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true,
    index: true 
  },
  firstName: { type: String, trim: true },
  lastName: { type: String, trim: true },
  imageUrl: { type: String },
  role: { 
    type: String, 
    enum: ['user', 'admin', 'developer'], 
    default: 'user' 
  },
  subscription: {
    plan: { 
      type: String, 
      enum: ['free', 'pro', 'enterprise'], 
      default: 'free' 
    },
    status: { 
      type: String, 
      enum: ['active', 'inactive', 'cancelled'], 
      default: 'active' 
    },
    expiresAt: { type: Date }
  },
  apiTokens: [ApiTokenSchema],
  preferences: {
    theme: { 
      type: String, 
      enum: ['light', 'dark', 'system'], 
      default: 'system' 
    },
    notifications: { type: Boolean, default: true },
    defaultDashboardVisibility: { 
      type: String, 
      enum: ['public', 'private'], 
      default: 'private' 
    }
  },
  usage: {
    dashboardsCreated: { type: Number, default: 0 },
    apiCallsThisMonth: { type: Number, default: 0 },
    storageUsed: { type: Number, default: 0 }
  },
  lastLoginAt: { type: Date },
}, {
  timestamps: true,
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      // Remove sensitive data from JSON output
      delete (ret as any).apiTokens;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// Additional indexes for performance
UserSchema.index({ 'apiTokens.hashedToken': 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ 'subscription.plan': 1, 'subscription.status': 1 });

// Virtual for full name
UserSchema.virtual('fullName').get(function() {
  return `${this.firstName || ''} ${this.lastName || ''}`.trim();
});

// Virtual for dashboard count
UserSchema.virtual('dashboardCount', {
  ref: 'Dashboard',
  localField: 'clerkId',
  foreignField: 'createdBy',
  count: true
});

// Method to generate API token
UserSchema.methods.generateApiToken = async function(
  name: string, 
  permissions: string[], 
  allowedDomains: string[] = []
): Promise<{ token: string; tokenData: IApiToken }> {
  const tokenId = crypto.randomUUID();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto
    .createHmac('sha256', process.env.API_TOKEN_SECRET!)
    .update(rawToken)
    .digest('hex');

  const expiresAt = process.env.API_TOKEN_EXPIRY 
    ? new Date(Date.now() + parseDuration(process.env.API_TOKEN_EXPIRY))
    : undefined;

  const tokenData: IApiToken = {
    tokenId,
    name,
    hashedToken,
    permissions,
    allowedDomains: allowedDomains.length > 0 ? allowedDomains : [],
    expiresAt,
    isActive: true,
    createdAt: new Date()
  };

  this.apiTokens.push(tokenData);
  await this.save();

  // Return the raw token (only time it's available)
  const token = `${tokenId}.${rawToken}`;
  return { token, tokenData };
};

// Method to validate API token
UserSchema.methods.validateApiToken = async function(token: string): Promise<IApiToken | null> {
  try {
    const [tokenId, rawToken] = token.split('.');
    if (!tokenId || !rawToken) return null;

    const hashedToken = crypto
      .createHmac('sha256', process.env.API_TOKEN_SECRET!)
      .update(rawToken)
      .digest('hex');

    const apiToken = this.apiTokens.find((t: IApiToken) => 
      t.tokenId === tokenId && 
      t.hashedToken === hashedToken &&
      t.isActive &&
      (!t.expiresAt || t.expiresAt > new Date())
    );

    if (apiToken) {
      // Update last used
      apiToken.lastUsed = new Date();
      await this.save();
      return apiToken;
    }

    return null;
  } catch (error) {
    return null;
  }
};

// Method to revoke API token
UserSchema.methods.revokeApiToken = async function(tokenId: string): Promise<boolean> {
  const tokenIndex = this.apiTokens.findIndex((t: IApiToken) => t.tokenId === tokenId);
  if (tokenIndex === -1) return false;

  this.apiTokens[tokenIndex].isActive = false;
  await this.save();
  return true;
};

// Method to increment API usage
UserSchema.methods.incrementApiUsage = async function(): Promise<void> {
  this.usage.apiCallsThisMonth += 1;
  await this.save();
};

// Method to check if user can create dashboard
UserSchema.methods.canCreateDashboard = function(): boolean {
  const limits = {
    free: 3,
    pro: 50,
    enterprise: Infinity
  };
  
  return this.usage.dashboardsCreated < (limits as any)[this.subscription.plan];
};

// Method to check if user can make API call
UserSchema.methods.canMakeApiCall = function(): boolean {
  const limits = {
    free: 1000,
    pro: 10000,
    enterprise: Infinity
  };
  
  return this.usage.apiCallsThisMonth < (limits as any)[this.subscription.plan];
};

// Helper function to parse duration strings like "30d", "1h", etc.
function parseDuration(duration: string): number {
  const units: { [key: string]: number } = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
    M: 30 * 24 * 60 * 60 * 1000,
    y: 365 * 24 * 60 * 60 * 1000
  };

  const match = duration.match(/^(\d+)([smhdwMy])$/);
  if (!match) throw new Error('Invalid duration format');

  const [, value, unit] = match;
  return parseInt(value) * units[unit];
}

export const User = mongoose.model<IUser>('User', UserSchema);