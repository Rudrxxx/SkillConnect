import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import UserData from '@/mongo/model/user';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    await connectDB();

    const exists = await UserData.findOne({ userId: body.userId });
    if (exists) {
      return NextResponse.json({ success: true, message: 'Already registered' });
    }

    const userData = {
      userId: body.userId,
      userImage: body.userImage,
      firstName: body.firstName,
      lastName: body.lastName || '',
      role: body.role,
      bio: body.bio || '',
      reviews: [],
    };

    if (body.role === 'client') {
      Object.assign(userData, {
        companyName: body.companyName || '',
        companyWebsite: body.companyWebsite || '',
      });
    } else if (body.role === 'freelancer') {
      Object.assign(userData, {
        skills: Array.isArray(body.skills) ? body.skills : [],
        experienceLevel: body.experienceLevel || 'beginner',
        portfolio: Array.isArray(body.portfolio) ? body.portfolio : [],
      });
    }

    await UserData.create(userData);
    return NextResponse.json({ success: true });
    
  } catch (err) {
    console.error('Registration error:', err);
    return NextResponse.json({ success: false, message: 'Registration failed' }, { status: 500 });
  }
}
