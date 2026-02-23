import { auth } from '@clerk/nextjs/server';
import { NextRequest } from 'next/server';
import { ApiErrorHandler } from './api-response';
import UserData from '@/mongo/model/user';
import { connectDB } from './db';

export interface AuthContext {
  userId: string;
  user?: any;
}

export async function requireAuth(req: NextRequest): Promise<
  { success: true; context: AuthContext } | 
  { success: false; response: Response }
> {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return {
        success: false,
        response: ApiErrorHandler.unauthorized('Authentication required')
      };
    }
    
    return {
      success: true,
      context: { userId }
    };
  } catch (error) {
    return {
      success: false,
      response: ApiErrorHandler.unauthorized('Invalid authentication')
    };
  }
}

export async function requireRole(
  req: NextRequest, 
  requiredRole: 'client' | 'freelancer'
): Promise<
  { success: true; context: AuthContext & { user: any } } | 
  { success: false; response: Response }
> {
  const authResult = await requireAuth(req);
  if (!authResult.success) {
    return authResult;
  }
  
  try {
    await connectDB();
    const user = await UserData.findOne({ 
      userId: authResult.context.userId,
      role: requiredRole 
    });
    
    if (!user) {
      return {
        success: false,
        response: ApiErrorHandler.forbidden(`${requiredRole} role required`)
      };
    }
    
    return {
      success: true,
      context: {
        ...authResult.context,
        user
      }
    };
  } catch (error) {
    return {
      success: false,
      response: ApiErrorHandler.internalError('Role verification failed')
    };
  }
}