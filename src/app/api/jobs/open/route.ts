import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Job from '@/mongo/model/jobschema';
import { auth } from '@clerk/nextjs/server';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    // Use aggregation pipeline to avoid N+1 queries
    const openJobsWithClients = await Job.aggregate([
      {
        $match: {
          $and: [
            { status: 'open' },
            { $or: [{ freelancerId: { $exists: false } }, { freelancerId: null }] }
          ]
        }
      },
      {
        $lookup: {
          from: 'userdatas', // MongoDB collection name (lowercase + 's')
          localField: 'clientId',
          foreignField: 'userId',
          as: 'clientData',
          pipeline: [
            {
              $project: {
                firstName: 1,
                lastName: 1,
                userImage: 1
              }
            }
          ]
        }
      },
      {
        $unwind: {
          path: '$clientData',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          _id: 1,
          jobId: 1,
          title: 1,
          description: 1,
          category: 1,
          budget: 1,
          deadline: 1,
          status: 1,
          createdAt: 1,
          updatedAt: 1,
          client: {
            clientId: '$clientId',
            name: {
              $concat: [
                { $ifNull: ['$clientData.firstName', ''] },
                ' ',
                { $ifNull: ['$clientData.lastName', ''] }
              ]
            },
            image: { $ifNull: ['$clientData.userImage', '/default-avatar.png'] }
          }
        }
      },
      {
        $sort: { createdAt: -1 }
      }
    ]);

    return NextResponse.json({
      success: true,
      data: openJobsWithClients,
      count: openJobsWithClients.length,
    });
  } catch (error) {
    console.error('Open jobs fetch error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch jobs' },
      { status: 500 }
    );
  }
}
