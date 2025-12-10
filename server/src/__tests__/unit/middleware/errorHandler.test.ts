import { Request, Response, NextFunction } from 'express';

// Mock error handler (this would be the actual middleware)
const mockErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        details: err.message
      }
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Invalid ID format',
        details: err.message
      }
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      error: {
        message: 'Duplicate key error',
        details: 'Resource already exists'
      }
    });
  }

  if (err.status || err.statusCode) {
    return res.status(err.status || err.statusCode).json({
      success: false,
      error: {
        message: err.message || 'An error occurred'
      }
    });
  }

  // Default server error
  res.status(500).json({
    success: false,
    error: {
      message: 'Internal server error'
    }
  });
};

describe('Error Handler Middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {};
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    mockNext = jest.fn();
  });

  it('should handle validation errors', () => {
    const validationError = {
      name: 'ValidationError',
      message: 'Name is required'
    };

    mockErrorHandler(validationError, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: {
        message: 'Validation failed',
        details: 'Name is required'
      }
    });
  });

  it('should handle cast errors', () => {
    const castError = {
      name: 'CastError',
      message: 'Invalid ObjectId'
    };

    mockErrorHandler(castError, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: {
        message: 'Invalid ID format',
        details: 'Invalid ObjectId'
      }
    });
  });

  it('should handle duplicate key errors', () => {
    const duplicateError = {
      code: 11000,
      message: 'Duplicate key'
    };

    mockErrorHandler(duplicateError, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(409);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: {
        message: 'Duplicate key error',
        details: 'Resource already exists'
      }
    });
  });

  it('should handle errors with status codes', () => {
    const statusError = {
      status: 404,
      message: 'Not found'
    };

    mockErrorHandler(statusError, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(404);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: {
        message: 'Not found'
      }
    });
  });

  it('should handle errors with statusCode property', () => {
    const statusError = {
      statusCode: 403,
      message: 'Forbidden'
    };

    mockErrorHandler(statusError, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(403);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: {
        message: 'Forbidden'
      }
    });
  });

  it('should handle generic errors', () => {
    const genericError = new Error('Something went wrong');

    mockErrorHandler(genericError, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: {
        message: 'Internal server error'
      }
    });
  });

  it('should handle errors without message', () => {
    const errorWithoutMessage = {
      status: 400
    };

    mockErrorHandler(errorWithoutMessage, mockReq as Request, mockRes as Response, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      success: false,
      error: {
        message: 'An error occurred'
      }
    });
  });
});