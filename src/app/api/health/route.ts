import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import mongoose from 'mongoose';

interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  services: {
    database: {
      status: 'connected' | 'disconnected' | 'error';
      responseTime?: number;
    };
    memory: {
      used: number;
      total: number;
      percentage: number;
    };
    uptime: number;
  };
  version: string;
}

export async function GET(): Promise<NextResponse<HealthStatus>> {
  const startTime = Date.now();
  
  try {
    // Check database connection
    const dbStart = Date.now();
    await connectDB();
    const dbResponseTime = Date.now() - dbStart;
    
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    
    // Get memory usage
    const memUsage = process.memoryUsage();
    const memoryUsed = memUsage.heapUsed;
    const memoryTotal = memUsage.heapTotal;
    const memoryPercentage = (memoryUsed / memoryTotal) * 100;
    
    // Get uptime
    const uptime = process.uptime();
    
    const healthStatus: HealthStatus = {
      status: dbStatus === 'connected' ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: {
          status: dbStatus,
          responseTime: dbResponseTime
        },
        memory: {
          used: Math.round(memoryUsed / 1024 / 1024), // MB
          total: Math.round(memoryTotal / 1024 / 1024), // MB
          percentage: Math.round(memoryPercentage)
        },
        uptime: Math.round(uptime)
      },
      version: process.env.npm_package_version || '1.0.0'
    };
    
    const statusCode = healthStatus.status === 'healthy' ? 200 : 503;
    return NextResponse.json(healthStatus, { status: statusCode });
    
  } catch (error) {
    const healthStatus: HealthStatus = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: {
          status: 'error'
        },
        memory: {
          used: 0,
          total: 0,
          percentage: 0
        },
        uptime: process.uptime()
      },
      version: process.env.npm_package_version || '1.0.0'
    };
    
    return NextResponse.json(healthStatus, { status: 503 });
  }
}