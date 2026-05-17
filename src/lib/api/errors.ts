export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class NetworkError extends ApiError {
  constructor(message = 'Network error occurred') {
    super(message, 0, 'NETWORK_ERROR');
    this.name = 'NetworkError';
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = 'Forbidden') {
    super(message, 403, 'FORBIDDEN');
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends ApiError {
  constructor(message = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends ApiError {
  constructor(
    message: string,
    public errors?: Record<string, string[]>,
  ) {
    super(message, 422, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class ServerError extends ApiError {
  constructor(message = 'Internal server error') {
    super(message, 500, 'SERVER_ERROR');
    this.name = 'ServerError';
  }
}

export const handleApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const { response } = error;

    if (!response) {
      return new NetworkError();
    }

    const { status, data } = response;

    switch (status) {
      case 401:
        return new UnauthorizedError(data?.message || 'Unauthorized');
      case 403:
        return new ForbiddenError(data?.message || 'Forbidden');
      case 404:
        return new NotFoundError(data?.message || 'Not found');
      case 422:
        return new ValidationError(
          data?.message || 'Validation failed',
          data?.errors,
        );
      case 500:
        return new ServerError(data?.message || 'Internal server error');
      default:
        return new ApiError(
          data?.message || 'An error occurred',
          status,
          data?.code,
        );
    }
  }

  return new ApiError('An unexpected error occurred', 0);
};

import axios from 'axios';