import { NextResponse } from 'next/server';

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  timestamp: string;
}

export interface ApiSuccess<T = unknown> {
  success: true;
  data: T;
  message?: string;
  timestamp: string;
}

export type ApiResponse<T = unknown> = ApiSuccess<T> | ApiError;

export class ApiErrorHandler {
  static badRequest(message: string, details?: unknown): NextResponse<ApiError> {
    return NextResponse.json({
      success: false,
      error: {
        code: 'BAD_REQUEST',
        message,
        details
      },
      timestamp: new Date().toISOString()
    }, { status: 400 });
  }

  static unauthorized(message = 'Unauthorized'): NextResponse<ApiError> {
    return NextResponse.json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message
      },
      timestamp: new Date().toISOString()
    }, { status: 401 });
  }

  static forbidden(message = 'Forbidden'): NextResponse<ApiError> {
    return NextResponse.json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message
      },
      timestamp: new Date().toISOString()
    }, { status: 403 });
  }

  static notFound(message = 'Resource not found'): NextResponse<ApiError> {
    return NextResponse.json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message
      },
      timestamp: new Date().toISOString()
    }, { status: 404 });
  }

  static conflict(message: string): NextResponse<ApiError> {
    return NextResponse.json({
      success: false,
      error: {
        code: 'CONFLICT',
        message
      },
      timestamp: new Date().toISOString()
    }, { status: 409 });
  }

  static internalError(message = 'Internal server error', details?: unknown): NextResponse<ApiError> {
    return NextResponse.json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message,
        details: process.env.NODE_ENV === 'development' ? details : undefined
      },
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }

  static success<T>(data: T, message?: string): NextResponse<ApiSuccess<T>> {
    return NextResponse.json({
      success: true,
      data,
      message,
      timestamp: new Date().toISOString()
    });
  }
}