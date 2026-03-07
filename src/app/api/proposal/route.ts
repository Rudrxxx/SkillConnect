import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { connectDB } from '@/lib/db';
import Proposal from '@/mongo/model/proposalschema';
import Job from '@/mongo/model/jobschema';
import User from '@/mongo/model/user';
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
    const validation = await validateRequest(req, schemas.proposalCreate);
    if (!validation.success) {
      return validation.response;
    }

    const { jobId, message, proposedAmount, estimatedDays } = validation.data;
    await connectDB();

    // Verify job exists and is open
    const job = await Job.findOne({ jobId, status: 'open' });
    if (!job) {
      return ApiErrorHandler.badRequest('Job not found or not open');
    }

    // Verify user is a freelancer
    const freelancer = await User.findOne({ userId, role: 'freelancer' });
    if (!freelancer) {
      return ApiErrorHandler.forbidden('Only freelancers can submit proposals');
    }

    // Check for existing proposal
    const existingProposal = await Proposal.findOne({ jobId, freelancerId: userId });
    if (existingProposal) {
      return ApiErrorHandler.conflict('Proposal already submitted for this job');
    }

    // Create proposal
    const newProposal = await Proposal.create({
      proposalId: uuidv4(),
      jobId,
      freelancerId: userId,
      message,
      proposedAmount,
      estimatedDays,
      status: 'pending',
    });

    // Update job and freelancer
    await Promise.all([
      Job.findOneAndUpdate(
        { jobId },
        { $push: { proposals: newProposal.proposalId } }
      ),
      User.findOneAndUpdate(
        { userId },
        { $push: { jobsProposed: newProposal.proposalId } }
      )
    ]);

    logger.info('Proposal submitted successfully', { 
      proposalId: newProposal.proposalId, 
      jobId, 
      freelancerId: userId 
    });
    
    return ApiErrorHandler.success(newProposal, 'Proposal submitted successfully');
    
  } catch (error) {
    logger.apiError('/api/proposal', error as Error, undefined);
    return ApiErrorHandler.internalError('Proposal submission failed');
  }
}
