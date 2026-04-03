# Deployment Checklist & Guide

## Pre-Deployment Checklist

### Environment & Security
- [ ] Verify all environment variables are set in production
- [ ] Update `NEXT_PUBLIC_APP_URL` to production domain
- [ ] Enable email confirmation in Supabase Auth settings
- [ ] Review Supabase RLS policies are in place
- [ ] Set strong password requirements in Auth settings
- [ ] Enable rate limiting in Vercel
- [ ] Set up custom domain in Vercel

### Testing
- [ ] Test signup flow end-to-end
- [ ] Test login/logout flow
- [ ] Test image upload and compression
- [ ] Test real-time chat messaging
- [ ] Test map functionality and markers
- [ ] Test search and filtering
- [ ] Test on mobile browsers
- [ ] Test geolocation on mobile
- [ ] Run Lighthouse audit (target: 90+)

### Database
- [ ] Verify all migrations executed
- [ ] Backup production database
- [ ] Test RLS policies with various users
- [ ] Verify indexes created for performance
- [ ] Monitor database connections

### API & Performance
- [ ] Test all API endpoints
- [ ] Monitor API response times
- [ ] Set up error monitoring (Sentry recommended)
- [ ] Configure CORS if needed
- [ ] Set up rate limiting rules
- [ ] Test with realistic data load

### Storage
- [ ] Test image upload to Vercel Blob
- [ ] Test image deletion
- [ ] Verify image compression working
- [ ] Monitor Blob storage usage
- [ ] Set up cost alerts

### SEO & Analytics
- [ ] Update meta tags in layout.tsx
- [ ] Set up Google Analytics
- [ ] Submit sitemap to search engines
- [ ] Test social sharing meta tags
- [ ] Configure canonical URLs

## Deployment Steps

### Option 1: Deploy to Vercel (Recommended)

#### 1. Prepare Repository
```bash
# Make sure all changes are committed
git add .
git commit -m "Ready for production deployment"
git push
```

#### 2. Connect to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Link project
vercel --prod
```

Or use the Vercel dashboard:
1. Go to vercel.com
2. Click "Add New..." → "Project"
3. Import your GitHub repository
4. Configure environment variables
5. Deploy

#### 3. Set Environment Variables

In Vercel dashboard → Project Settings → Environment Variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
BLOB_READ_WRITE_TOKEN=your-blob-token
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

#### 4. Configure Custom Domain
1. Go to Settings → Domains
2. Add your custom domain
3. Update DNS records (follow Vercel instructions)
4. Wait for SSL certificate (up to 24 hours)

#### 5. Set Up Auto-Deployments
```
In Vercel dashboard:
- Settings → Git
- Enable "Automatic Deployments" for main branch
- Optional: Set preview for all branches
```

### Option 2: Deploy to Self-Hosted Server

#### Prerequisites
- Node.js 18+
- PM2 or systemd
- Nginx or Apache
- SSL certificate

#### Steps

1. **Build the application**
```bash
pnpm install
pnpm build
```

2. **Set environment variables**
```bash
export NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
export NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
export BLOB_READ_WRITE_TOKEN=your-blob-token
export NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

3. **Start with PM2**
```bash
npm i -g pm2
pm2 start "pnpm start" --name "lost-found"
pm2 save
pm2 startup
```

4. **Configure Nginx**
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

5. **Set up SSL (Let's Encrypt)**
```bash
sudo certbot certonly -a nginx -d yourdomain.com
```

## Post-Deployment

### Monitoring & Health Checks

1. **Set up Error Tracking**
```bash
# Install Sentry
npm i @sentry/nextjs

# Configure in next.config.js
```

2. **Monitor Database**
- Check Supabase dashboard for slow queries
- Monitor connection count
- Review storage usage

3. **Monitor Blob Storage**
- Check usage in Vercel dashboard
- Set up cost alerts
- Monitor API rate limits

4. **Check Analytics**
- Google Analytics
- Vercel Analytics
- Real User Monitoring (RUM)

### Performance Optimization

1. **Image Optimization**
```typescript
// Already using Next.js Image optimization
import Image from 'next/image'
```

2. **Code Splitting**
```typescript
// Already implemented with dynamic imports
import dynamic from 'next/dynamic'
```

3. **Database Optimization**
- Monitor slow queries
- Review index performance
- Consider connection pooling

4. **Caching Strategy**
```typescript
// Add cache headers in next.config.js
export const defaultCacheControl = 'public, max-age=3600'
```

### Database Backups

#### Supabase Automatic Backups
- Supabase automatically backs up daily
- Retention: 7 days for free tier
- 30 days for paid tiers

#### Manual Backup
```bash
# Export data using Supabase CLI
supabase db pull > backup.sql

# Or use pg_dump
pg_dump postgresql://user:password@host/database > backup.sql
```

### Scaling Strategy

#### Phase 1: Current Setup (0-10K users)
- Single Supabase project
- Vercel serverless functions
- Global CDN via Vercel Edge

#### Phase 2: Growth (10K-100K users)
- Enable Supabase connection pooling
- Implement Redis caching (Upstash)
- Add search indexing (PostgreSQL FTS)
- Enable ISR (Incremental Static Regeneration)

#### Phase 3: Scale (100K+ users)
- Multiple Supabase replica regions
- Dedicated cache layer
- Message queue (Bull, RabbitMQ)
- Separate read/write databases
- CDN for static assets

## Security Hardening

### 1. HTTPS & Security Headers
```typescript
// Already configured in next.config.js
module.exports = {
  headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains'
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          }
        ]
      }
    ]
  }
}
```

### 2. Content Security Policy
Add to `next.config.js`:
```typescript
headers() {
  return [{
    key: 'Content-Security-Policy',
    value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
  }]
}
```

### 3. Rate Limiting
```bash
# Install middleware
npm i @vercel/edge-functions

# Configure in middleware.ts
```

### 4. Regular Security Audits
```bash
# Check for vulnerabilities
npm audit
npm audit fix

# Keep dependencies updated
npm update
```

## Monitoring Dashboard Setup

### Vercel Analytics
- Automatically enabled
- Check deployment status
- Monitor build times

### Custom Monitoring
```typescript
// Add to _app.tsx or layout.tsx
import { Analytics } from '@vercel/analytics/next'

export default function RootLayout() {
  return (
    <html>
      <body>
        <YourApp />
        <Analytics />
      </body>
    </html>
  )
}
```

### Recommended Tools
- **Error Tracking:** Sentry
- **Performance:** New Relic, Datadog
- **Uptime:** Uptime Robot, StatusPage
- **Logs:** LogRocket, Papertrail
- **Metrics:** Prometheus + Grafana

## Rollback Strategy

### If Deployment Fails

1. **Quick Rollback on Vercel**
```bash
vercel rollback
```

2. **Manual Rollback**
```bash
# Redeploy previous commit
git revert HEAD
git push
```

3. **Database Issues**
- Restore from automated Supabase backup
- Use manual backup if needed

## Maintenance

### Weekly Tasks
- [ ] Monitor error rates
- [ ] Check database storage usage
- [ ] Review slow query logs
- [ ] Monitor Blob storage costs

### Monthly Tasks
- [ ] Security audit logs
- [ ] Database optimization
- [ ] Update dependencies
- [ ] Review user feedback

### Quarterly Tasks
- [ ] Full security audit
- [ ] Performance benchmarking
- [ ] Disaster recovery test
- [ ] Capacity planning review

## Support & Incident Response

### Contact Information
- Supabase Support: dashboard.supabase.com
- Vercel Support: vercel.com/support
- GitHub Issues: [repository]
- Email: support@lostandfound.app

### Incident Response Plan
1. Detect issue via monitoring
2. Alert team immediately
3. Assess impact and severity
4. Execute rollback if needed
5. Investigate root cause
6. Apply fix and deploy
7. Monitor for 24 hours
8. Post-mortem analysis

### Status Page
- Set up at statuspage.io
- Post incident updates
- Maintain uptime history

## Performance Targets

- **Page Load:** < 2 seconds
- **API Response:** < 200ms
- **Time to Interactive:** < 3 seconds
- **Lighthouse Score:** 90+
- **Uptime:** 99.9%
- **Database Response:** < 100ms

## Successful Deployment Checklist

When all items checked, you're ready for production:

- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database migrated
- [ ] Security hardened
- [ ] Performance benchmarked
- [ ] Monitoring set up
- [ ] Backups configured
- [ ] Documentation updated
- [ ] Team trained
- [ ] Incident response plan ready

---

**Deployment Date:** ___________
**Deployed By:** ___________
**Status:** Production / Staging
**Notes:** ___________
