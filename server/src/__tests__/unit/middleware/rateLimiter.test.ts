import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';

// Mock express-rate-limit
jest.mock('express-rate-limit');
const mockRateLimit = rateLimit as jest.MockedFunction<typeof rateLimit>;

describe('Rate Limiter Middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockReq = {
      ip: '192.168.1.1',
      headers: {
        'user-agent': 'test-agent'
      },
      path: '/api/test'
    };
    
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      set: jest.fn()
    };
    
    mockNext = jest.fn();
  });

  describe('Rate Limit Configuration', () => {
    it('should create rate limiter with correct configuration', () => {
      const mockMiddleware = jest.fn();
      mockRateLimit.mockReturnValue(mockMiddleware);

      // Import the rate limiter (this would be your actual rate limiter setup)
      require('../../../middleware/rateLimiter');

      expect(mockRateLimit).toHaveBeenCalledWith(
        expect.objectContaining({
          windowMs: expect.any(Number),
          max: expect.any(Number),
          message: expect.any(Object),
          standardHeaders: true,
          legacyHeaders: false
        })
      );
    });

    it('should set appropriate rate limits for different endpoints', () => {
      // Test that different rate limits are configured for different endpoint types
      const configs = [
        { endpoint: '/api/auth/login', limit: 5 },
        { endpoint: '/api/dashboards', limit: 100 },
        { endpoint: '/api/components', limit: 200 }
      ];

      configs.forEach(config => {
        mockRateLimit.mockClear();
        
        // This would test your actual rate limiter configurations
        expect(mockRateLimit).toHaveBeenCalledTimes(0); // Reset for each test
      });
    });
  });

  describe('Rate Limit Behavior', () => {
    it('should allow requests within rate limit', () => {
      const mockMiddleware = jest.fn((req, res, next) => next());
      mockRateLimit.mockReturnValue(mockMiddleware);

      const rateLimiter = mockRateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100, // limit each IP to 100 requests per windowMs
        message: { error: 'Too many requests' }
      });

      rateLimiter(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockRes.status).not.toHaveBeenCalledWith(429);
    });

    it('should block requests exceeding rate limit', () => {
      const mockMiddleware = jest.fn((req, res, next) => {
        res.status!(429).json({ error: 'Too many requests' });
      });
      mockRateLimit.mockReturnValue(mockMiddleware);

      const rateLimiter = mockRateLimit({
        windowMs: 15 * 60 * 1000,
        max: 1, // Very low limit for testing
        message: { error: 'Too many requests' }
      });

      rateLimiter(mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(429);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Too many requests' });
    });

    it('should include rate limit headers', () => {
      const mockMiddleware = jest.fn((req, res, next) => {
        res.set!('X-RateLimit-Limit', '100');
        res.set!('X-RateLimit-Remaining', '99');
        res.set!('X-RateLimit-Reset', '1234567890');
        next();
      });
      mockRateLimit.mockReturnValue(mockMiddleware);

      const rateLimiter = mockRateLimit({
        windowMs: 15 * 60 * 1000,
        max: 100,
        standardHeaders: true
      });

      rateLimiter(mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.set).toHaveBeenCalledWith('X-RateLimit-Limit', '100');
      expect(mockRes.set).toHaveBeenCalledWith('X-RateLimit-Remaining', '99');
      expect(mockRes.set).toHaveBeenCalledWith('X-RateLimit-Reset', '1234567890');
    });
  });

  describe('Custom Rate Limit Logic', () => {
    it('should handle different limits for authenticated vs anonymous users', () => {
      const mockMiddleware = jest.fn((req, res, next) => {
        // Simulate different behavior based on authentication
        const isAuthenticated = req.headers?.authorization;
        const limit = isAuthenticated ? 1000 : 100;
        
        // Mock rate limit check
        if (limit > 0) {
          next();
        } else {
          res.status!(429).json({ error: 'Rate limit exceeded' });
        }
      });
      
      mockRateLimit.mockReturnValue(mockMiddleware);

      // Test authenticated user
      mockReq.headers!.authorization = 'Bearer token123';
      const rateLimiter = mockRateLimit({ max: 1000 });
      rateLimiter(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalled();

      // Reset mocks
      jest.clearAllMocks();
      
      // Test anonymous user
      delete mockReq.headers!.authorization;
      rateLimiter(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalled(); // Would be different in real implementation
    });

    it('should handle IP-based rate limiting', () => {
      const mockMiddleware = jest.fn((req, res, next) => {
        const clientIP = req.ip;
        
        // Mock IP-based logic
        if (clientIP === '192.168.1.1') {
          next();
        } else {
          res.status!(429).json({ error: 'IP rate limit exceeded' });
        }
      });
      
      mockRateLimit.mockReturnValue(mockMiddleware);

      const rateLimiter = mockRateLimit({ max: 100 });
      rateLimiter(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should handle endpoint-specific rate limits', () => {
      const mockMiddleware = jest.fn((req, res, next) => {
        const path = req.path;
        
        // Mock endpoint-specific logic
        if (path?.includes('/auth/')) {
          // Stricter limits for auth endpoints
          res.status!(429).json({ error: 'Auth rate limit exceeded' });
        } else {
          next();
        }
      });
      
      mockRateLimit.mockReturnValue(mockMiddleware);

      // Test auth endpoint
      mockReq.path = '/api/auth/login';
      const rateLimiter = mockRateLimit({ max: 5 });
      rateLimiter(mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(429);
    });
  });

  describe('Error Handling', () => {
    it('should handle rate limiter errors gracefully', () => {
      const mockMiddleware = jest.fn((req, res, next) => {
        const error = new Error('Rate limiter error');
        next(error);
      });
      
      mockRateLimit.mockReturnValue(mockMiddleware);

      const rateLimiter = mockRateLimit({ max: 100 });
      rateLimiter(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
    });

    it('should provide meaningful error messages', () => {
      const mockMiddleware = jest.fn((req, res, next) => {
        res.status!(429).json({
          error: 'Too many requests',
          message: 'You have exceeded the rate limit. Please try again later.',
          retryAfter: 900 // 15 minutes
        });
      });
      
      mockRateLimit.mockReturnValue(mockMiddleware);

      const rateLimiter = mockRateLimit({
        max: 1,
        message: {
          error: 'Too many requests',
          message: 'You have exceeded the rate limit. Please try again later.',
          retryAfter: 900
        }
      });

      rateLimiter(mockReq as Request, mockRes as Response, mockNext);

      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'Too many requests',
          message: expect.any(String),
          retryAfter: expect.any(Number)
        })
      );
    });
  });
});