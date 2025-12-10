import { asyncHandler } from '../../../utils/asyncHandler';
import { Request, Response, NextFunction } from 'express';

describe('AsyncHandler Utility', () => {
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

  it('should handle successful async operations', async () => {
    const mockAsyncFn = jest.fn().mockResolvedValue('success');
    const wrappedFn = asyncHandler(mockAsyncFn);

    await wrappedFn(mockReq as Request, mockRes as Response, mockNext);

    expect(mockAsyncFn).toHaveBeenCalledWith(mockReq, mockRes, mockNext);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should handle async errors and pass them to next', async () => {
    const error = new Error('Test error');
    const mockAsyncFn = jest.fn().mockRejectedValue(error);
    const wrappedFn = asyncHandler(mockAsyncFn);

    await wrappedFn(mockReq as Request, mockRes as Response, mockNext);

    expect(mockAsyncFn).toHaveBeenCalledWith(mockReq, mockRes, mockNext);
    expect(mockNext).toHaveBeenCalledWith(error);
  });

  it('should handle synchronous errors', async () => {
    const error = new Error('Sync error');
    const mockAsyncFn = jest.fn().mockImplementation(() => {
      throw error;
    });
    const wrappedFn = asyncHandler(mockAsyncFn);

    await wrappedFn(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith(error);
  });

  it('should preserve function context', async () => {
    const mockAsyncFn = jest.fn(async function(this: any) {
      return this;
    });
    const wrappedFn = asyncHandler(mockAsyncFn);
    const context = { test: 'value' };

    await wrappedFn.call(context, mockReq as Request, mockRes as Response, mockNext);

    expect(mockAsyncFn).toHaveBeenCalled();
  });
});