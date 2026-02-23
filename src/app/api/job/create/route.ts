import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Job from "@/mongo/model/jobschema";
import UserData from "@/mongo/model/user";
import { v4 as uuidv4 } from 'uuid';
import { validateRequest, schemas } from '@/lib/validation';
import { ApiErrorHandler } from '@/lib/api-response';
import { logger } from '@/lib/logger';
import { apiRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await apiRateLimit(req);
    if (rateLimitResult) return rateLimitResult;

    const { userId } = await auth();
    if (!userId) {
      return ApiErrorHandler.unauthorized();
    }

    // Validate request body
    const validation = await validateRequest(req, schemas.jobCreate);
    if (!validation.success) {
      return validation.response;
    }

    const body = validation.data;
    await connectDB();

    // Verify user is a client
    const user = await UserData.findOne({ userId, role: 'client' });
    if (!user) {
      return ApiErrorHandler.forbidden('Only clients can create jobs');
    }

    const job = await Job.create({
      jobId: uuidv4(),
      title: body.title,
      description: body.description,
      category: body.category,
      budget: body.budget,
      deadline: new Date(body.deadline),
      clientId: userId,
      references: body.references || [],
      resources: body.resources || [],
    });

    await UserData.findOneAndUpdate(
      { userId },
      { $push: { jobsPosted: job.jobId } }
    );

    logger.info('Job created successfully', { jobId: job.jobId, clientId: userId });
    return ApiErrorHandler.success(job, 'Job created successfully');
    
  } catch (error) {
    logger.apiError('/api/job/create', error as Error, undefined, { endpoint: 'job-create' });
    return ApiErrorHandler.internalError('Job creation failed');
  }
}
