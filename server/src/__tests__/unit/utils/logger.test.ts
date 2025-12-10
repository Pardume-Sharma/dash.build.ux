import { logger } from '../../../utils/logger';

// Mock console methods
const mockConsole = {
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn()
};

// Replace console methods
Object.assign(console, mockConsole);

describe('Logger Utility', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('info logging', () => {
    it('should log info messages', () => {
      const message = 'This is an info message';
      logger.info(message);
      
      expect(console.info).toHaveBeenCalledWith(
        expect.stringContaining('INFO'),
        expect.stringContaining(message)
      );
    });

    it('should log info with additional data', () => {
      const message = 'User logged in';
      const data = { userId: '123', email: 'test@example.com' };
      
      logger.info(message, data);
      
      expect(console.info).toHaveBeenCalledWith(
        expect.stringContaining('INFO'),
        expect.stringContaining(message),
        data
      );
    });
  });

  describe('error logging', () => {
    it('should log error messages', () => {
      const message = 'This is an error message';
      logger.error(message);
      
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('ERROR'),
        expect.stringContaining(message)
      );
    });

    it('should log error objects', () => {
      const error = new Error('Test error');
      logger.error('An error occurred', error);
      
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('ERROR'),
        expect.stringContaining('An error occurred'),
        error
      );
    });
  });

  describe('warn logging', () => {
    it('should log warning messages', () => {
      const message = 'This is a warning';
      logger.warn(message);
      
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining('WARN'),
        expect.stringContaining(message)
      );
    });
  });

  describe('debug logging', () => {
    it('should log debug messages in development', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';
      
      const message = 'Debug information';
      logger.debug(message);
      
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('DEBUG'),
        expect.stringContaining(message)
      );
      
      process.env.NODE_ENV = originalEnv;
    });

    it('should not log debug messages in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      
      const message = 'Debug information';
      logger.debug(message);
      
      expect(console.log).not.toHaveBeenCalled();
      
      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('log formatting', () => {
    it('should include timestamp in log messages', () => {
      logger.info('Test message');
      
      expect(console.info).toHaveBeenCalledWith(
        expect.stringMatching(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/),
        expect.any(String)
      );
    });

    it('should include log level in messages', () => {
      logger.error('Error message');
      
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('[ERROR]'),
        expect.any(String)
      );
    });
  });

  describe('structured logging', () => {
    it('should handle objects in log data', () => {
      const logData = {
        userId: '123',
        action: 'login',
        timestamp: new Date().toISOString(),
        metadata: {
          ip: '192.168.1.1',
          userAgent: 'Mozilla/5.0'
        }
      };
      
      logger.info('User action', logData);
      
      expect(console.info).toHaveBeenCalledWith(
        expect.stringContaining('INFO'),
        expect.stringContaining('User action'),
        logData
      );
    });

    it('should handle arrays in log data', () => {
      const errors = ['Error 1', 'Error 2', 'Error 3'];
      logger.error('Multiple errors occurred', { errors });
      
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('ERROR'),
        expect.stringContaining('Multiple errors occurred'),
        { errors }
      );
    });
  });
});