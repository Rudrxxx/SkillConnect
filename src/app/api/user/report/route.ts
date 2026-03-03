// src/app/api/user/report/route.ts
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import Report from "@/mongo/model/reportschema";
import Job from "@/mongo/model/jobschema"; // 🔹 make sure you have this
import { v4 as uuidv4 } from "uuid";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();
    const { reporterId, reportedId, reason, jobId } = await req.json();

    if (!reporterId || !reportedId || !reason || !jobId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if user has 5 or more reports
    const existingReports = await Report.countDocuments({ reportedId });

    if (existingReports >= 4) {
      // This will be the 5th report, ban the user
      try {
        await fetch(`https://api.clerk.com/v1/users/${reportedId}`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${process.env.CLERK_SECRET_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            banned: true
          })
        });
      } catch (clerkError) {
        console.error("Error banning user in Clerk:", clerkError);
      }
    }

    // Save the report
    const report = new Report({
      reportId: uuidv4(),
      reporterId,
      reportedId,
      reason,
      jobId,
    });

    await report.save();

    // 🔹 Mark the job as cancelled
    await Job.findOneAndUpdate(
      { jobId },
      { status: "cancelled" },
      { new: true }
    );

    return NextResponse.json({ message: "Report submitted and job cancelled" });
  } catch (error) {
    console.error("Error submitting report:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
