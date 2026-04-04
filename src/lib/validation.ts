import { z } from 'zod';
import { NextRequest } from 'next/server';
import { ApiErrorHandler } from './api-response';

// Common validation schemas
export const schemas = {
  jobCreate: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(100),
    description: z.string().min(10, 'Description must be at least 10 characters').max(2000),
    category: z.string().min(2, 'Category is required').max(50),
    budget: z.number().positive().max(1000000),
    deadline: z.string().min(1, 'Deadline is required'),
    references: z.array(z.string().url()).optional(),
    resources: z.array(z.string().url()).optional(),
  }),

  proposalCreate: z.object({
    jobId: z.string().uuid(),
    message: z.string().min(20).max(1000),
    proposedAmount: z.number().positive().max(1000000),
    estimatedDays: z.number().int().positive().max(365),
  }),

  userRegister: z.object({
    userId: z.string().min(1),
    userImage: z.string().url(),
    firstName: z.string().min(1).max(50),
    lastName: z.string().max(50).optional(),
    role: z.enum(['client', 'freelancer']),
    bio: z.string().max(500).optional(),
    skills: z.array(z.string().max(30)).max(20).optional(),
    experienceLevel: z.enum(['beginner', 'intermediate', 'expert']).optional(),
    companyName: z.string().max(100).optional(),
    companyWebsite: z.string().url().optional(),
    portfolio: z.array(z.object({
      title: z.string().max(100),
      link: z.string().url(),
    })).max(10).optional(),
  }).passthrough(),
};

export async function validateRequest<T>(
  req: NextRequest,
  schema: z.ZodSchema<T>
): Promise<{ success: true; data: T } | { success: false; response: Response }> {
  try {
    const body = await req.json();
    const validatedData = schema.parse(body);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        response: ApiErrorHandler.badRequest(
          'Validation failed',
          error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message
          }))
        )
      };
    }
    return {
      success: false,
      response: ApiErrorHandler.badRequest('Invalid request body')
    };
  }
}

// Sanitization helpers
export const sanitize = {
  string: (str: string): string => {
    return str.trim().replace(/[<>\"']/g, '');
  },
  
  email: (email: string): string => {
    return email.toLowerCase().trim();
  },
  
  url: (url: string): string => {
    try {
      return new URL(url.trim()).toString();
    } catch {
      throw new Error('Invalid URL format');
    }
  }
};