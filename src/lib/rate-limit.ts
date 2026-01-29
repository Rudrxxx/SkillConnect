import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { NextRequest, NextResponse } from 'next/server';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export function rateLimit(options: {
  windowMs: number;
  maxRequests: number;
  prefix?: string;
}) {
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(
      options.maxRequests,
      `${options.windowMs}ms` as `${number} ms`
    ),
    prefix: options.prefix || 'ratelimit',
  });

  return async (req: NextRequest) => {
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const key = `${ip}:${req.nextUrl.pathname}`;

    const { success } = await limiter.limit(key);

    if (!success) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429 }
      );
    }

    return null;
  };
}

// Common rate limiters
export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 100,
  prefix: 'api',
});

export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5,
  prefix: 'auth',
});