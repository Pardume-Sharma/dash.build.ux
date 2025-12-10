import { Request, Response, NextFunction } from 'express';
import { clerkClient } from '@clerk/clerk-sdk-node';
import { User, IUser } from '../models/User.model';
import crypto from 'crypto';

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
      apiToken?: {
        tokenData: any;
        permissions: string[];
      };
    }
  }
}

export interface AuthenticatedRequest extends Request {
  user: IUser;
}

// Middleware to authenticate Clerk JWT tokens
export const authenticateClerk = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: { message: 'No authentication token provided' }
      });
    }

    // Verify the token with Clerk
    const payload = await clerkClient.verifyToken(token);
    
    if (!payload || !payload.sub) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid authentication token' }
      });
    }

    // Find or create user in our database
    let user = await User.findOne({ clerkId: payload.sub });
    
    if (!user) {
      // Get user details from Clerk
      const clerkUser = await clerkClient.users.getUser(payload.sub);
      
      // Create new user in our database
      user = new User({
        clerkId: payload.sub,
        email: clerkUser.emailAddresses[0]?.emailAddress,
        firstName: clerkUser.firstName,
        lastName: clerkUser.lastName,
        imageUrl: clerkUser.imageUrl,
        lastLoginAt: new Date()
      });
      
      await user.save();
    } else {
      // Update last login
      user.lastLoginAt = new Date();
      await user.save();
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({
      success: false,
      error: { message: 'Authentication failed' }
    });
  }
};

// Middleware to authenticate API tokens
export const authenticateApiToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const apiKey = req.headers['x-api-key'] as string;
    
    if (!apiKey) {
      return res.status(401).json({
        success: false,
        error: { message: 'API key required' }
      });
    }

    // We'll check domain restrictions after validating the token
    // to use token-specific allowed domains

    // Find user with this API token
    const [tokenId] = apiKey.split('.');
    if (!tokenId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid API key format' }
      });
    }

    const user = await User.findOne({ 'apiTokens.tokenId': tokenId });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid API key' }
      });
    }

    // Validate the token
    const tokenData = await user.validateApiToken(apiKey);
    if (!tokenData) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid or expired API key' }
      });
    }

    // Check domain restrictions specific to this token
    const origin = req.headers.origin || req.headers.referer;
    if (origin && tokenData.allowedDomains && tokenData.allowedDomains.length > 0) {
      try {
        const domain = new URL(origin).hostname;
        const isAllowed = tokenData.allowedDomains.some((allowed: string) => 
          domain === allowed || domain.endsWith(`.${allowed}`)
        );
        
        if (!isAllowed) {
          return res.status(403).json({
            success: false,
            error: { 
              message: 'Domain not allowed for this API key',
              allowedDomains: tokenData.allowedDomains
            }
          });
        }
      } catch (urlError) {
        // If origin is not a valid URL, allow the request
        console.warn('Invalid origin URL:', origin);
      }
    }

    // Check if user can make API calls
    if (!user.canMakeApiCall()) {
      return res.status(429).json({
        success: false,
        error: { message: 'API rate limit exceeded for your subscription plan' }
      });
    }

    // Increment API usage
    await user.incrementApiUsage();

    req.user = user;
    req.apiToken = {
      tokenData,
      permissions: tokenData.permissions
    };

    next();
  } catch (error) {
    console.error('API token authentication error:', error);
    return res.status(401).json({
      success: false,
      error: { message: 'API authentication failed' }
    });
  }
};

// Middleware to authenticate either Clerk token or API token
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const hasApiKey = req.headers['x-api-key'];
  const hasAuthToken = req.headers.authorization;

  if (hasApiKey) {
    return authenticateApiToken(req, res, next);
  } else if (hasAuthToken) {
    return authenticateClerk(req, res, next);
  } else {
    return res.status(401).json({
      success: false,
      error: { message: 'Authentication required. Provide either Authorization header or X-API-Key header.' }
    });
  }
};

// Middleware to check user roles
export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { message: 'Authentication required' }
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: { message: 'Insufficient permissions' }
      });
    }

    next();
  };
};

// Middleware to check API token permissions
export const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { message: 'Authentication required' }
      });
    }

    // If using API token, check permissions
    if (req.apiToken) {
      if (!req.apiToken.permissions.includes(permission) && !req.apiToken.permissions.includes('*')) {
        return res.status(403).json({
          success: false,
          error: { message: `Permission '${permission}' required` }
        });
      }
    }
    // If using Clerk token, allow access for authenticated users
    // Role-based restrictions can be added per endpoint if needed
    else {
      // For now, allow all authenticated users to access their own resources
      // Specific role checks can be added with requireRole middleware if needed
    }

    next();
  };
};

// Middleware to check subscription limits
export const checkSubscriptionLimit = (feature: 'dashboard' | 'api') => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { message: 'Authentication required' }
      });
    }

    let canProceed = false;
    
    switch (feature) {
      case 'dashboard':
        canProceed = req.user.canCreateDashboard();
        break;
      case 'api':
        canProceed = req.user.canMakeApiCall();
        break;
    }

    if (!canProceed) {
      return res.status(402).json({
        success: false,
        error: { 
          message: `${feature} limit reached for your subscription plan`,
          upgradeRequired: true,
          currentPlan: req.user.subscription.plan
        }
      });
    }

    next();
  };
};