import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Job from "@/mongo/model/jobschema";
import UserData from "@/mongo/model/user";

// PATCH /api/job/[jobId]/cancel
export async function PATCH(
  _: NextRequest,
  context: { params: Promise<{ jobId: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { jobId } = await context.params; 

    await connectDB();

    const job = await Job.findOne({ jobId: jobId }); 
    if (!job) {
      return NextResponse.json({ success: false, message: "Job not found" }, { status: 404 });
    }

    if (job.clientId !== userId) {
      return NextResponse.json({ success: false, message: "Forbidden: You do not own this job." }, { status: 403 });
    }

    if (job.status === "completed") {
      return NextResponse.json({ success: false, message: "Completed jobs cannot be cancelled." }, { status: 400 });
    }

    job.status = "cancelled";
    await job.save();

    // Clean up user references
    await UserData.updateOne(
      { userId: job.clientId },
      { $pull: { jobsPosted: jobId, jobsInProgress: jobId } }
    );

    if (job.freelancerId) {
      await UserData.updateOne(
        { userId: job.freelancerId },
        { $pull: { jobsInProgress: jobId } }
      );
    }

    return NextResponse.json({ success: true, message: "Job cancelled successfully", data: job });
  } catch (error) {
    console.error("Cancel job error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
