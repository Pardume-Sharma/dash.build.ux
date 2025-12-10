import { Request, Response, NextFunction } from 'express';

// Simple in-memory cache
const cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

export const cacheMiddleware = (ttlMinutes: number = 30) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.originalUrl;
    const cached = cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return res.json(cached.data);
    }
    
    // Override res.json to cache the response
    const originalJson = res.json;
    res.json = function(data: any) {
      // Only cache successful responses
      if (res.statusCode === 200) {
        cache.set(key, {
          data,
          timestamp: Date.now(),
          ttl: ttlMinutes * 60 * 1000
        });
      }
      return originalJson.call(this, data);
    };
    
    next();
  };
};

// Cache specifically for system dashboards (longer TTL)
export const systemDashboardCache = cacheMiddleware(60); // 1 hour

// Cache for landing page data (shorter TTL)
export const landingPageCache = cacheMiddleware(15); // 15 minutes

// Clear cache function
export const clearCache = (pattern?: string) => {
  if (pattern) {
    for (const key of cache.keys()) {
      if (key.includes(pattern)) {
        cache.delete(key);
      }
    }
  } else {
    cache.clear();
  }
};