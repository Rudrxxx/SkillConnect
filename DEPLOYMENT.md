# SkillConnect Production Deployment Guide

## Prerequisites

- Docker & Docker Compose
- MongoDB Atlas account or MongoDB server
- Clerk account with API keys
- Domain name (optional)

## Environment Setup

1. Copy environment template:
```bash
cp .env.example .env.local
```

2. Update `.env.local` with production values:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/skillconnect
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_your_key
CLERK_SECRET_KEY=sk_live_your_key
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

## Database Setup

1. Create indexes:
```bash
bun run db:indexes
```

2. Create initial backup:
```bash
bun run backup:create
```

## Docker Deployment

1. Build and start:
```bash
docker-compose up -d --build
```

2. Check health:
```bash
curl http://localhost:3000/api/health
```

## Security Checklist

- [ ] Environment variables secured
- [ ] HTTPS enabled
- [ ] CORS configured for production domain
- [ ] Rate limiting active
- [ ] Database indexes created
- [ ] Backup strategy implemented
- [ ] Health monitoring setup

## Monitoring

- Health endpoint: `/api/health`
- Logs: `docker-compose logs -f`
- Database backup: `bun run backup:create`


## Scaling

For high traffic:
1. Enable Redis for session storage
2. Use MongoDB replica set
3. Implement CDN for static assets
4. Add load balancer

## Troubleshooting

Common issues:
- Database connection: Check MONGODB_URI
- Authentication: Verify Clerk keys
- CORS errors: Update NEXT_PUBLIC_APP_URL
- Memory issues: Increase Docker limits