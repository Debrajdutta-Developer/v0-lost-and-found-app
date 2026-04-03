# QUICK START GUIDE

## 5-Minute Setup

### Step 1: Prerequisites Check
```bash
# Make sure you have:
node --version        # v18 or higher
pnpm --version        # Latest

# Required accounts:
# - Supabase (supabase.com)
# - Vercel (vercel.com)
```

### Step 2: Clone & Install
```bash
git clone <repository>
cd lost-found-network
pnpm install
```

### Step 3: Get Your Credentials

#### Supabase
1. Go to supabase.com → New Project
2. Fill in project details
3. Wait for database to be ready
4. Go to Settings → API
5. Copy `Project URL` and `Anon Key`

#### Vercel Blob
1. Go to vercel.com → Storage → Create
2. Choose Blob
3. Copy your `BLOB_READ_WRITE_TOKEN`

### Step 4: Create `.env.local`
```bash
cat > .env.local << EOF
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
BLOB_READ_WRITE_TOKEN=YOUR-BLOB-TOKEN
NEXT_PUBLIC_APP_URL=http://localhost:3000
EOF
```

### Step 5: Run Database Migrations
```bash
# In Supabase dashboard:
# 1. Go to SQL Editor
# 2. New Query
# 3. Copy & run scripts/001_create_schema.sql
# 4. Copy & run scripts/002_enable_rls.sql
# 5. Copy & run scripts/003_profile_trigger.sql
```

### Step 6: Start Development
```bash
pnpm dev
# Visit http://localhost:3000
```

---

## Testing the App

### 1. Signup
- Click "Get Started"
- Fill in email, password, name, phone
- Confirm email (if enabled)

### 2. Create a Post
- Click "Post Item"
- Select "Lost" or "Found"
- Fill in details
- Click "Get Location"
- Upload image
- Submit

### 3. View Feed
- See your post appear
- Try searching/filtering
- Click on item for details

### 4. Try Map
- Click "Map" button
- See items with location markers

### 5. Test Chat
- Go to another user's item
- Click "Send Message"
- Type a message
- See real-time delivery

---

## Troubleshooting

### "Supabase connection error"
```bash
# Check credentials in .env.local
# Verify Supabase project is running
# Try: pnpm dev again
```

### "Image upload fails"
```bash
# Verify BLOB_READ_WRITE_TOKEN is correct
# Check Vercel Blob is enabled in dashboard
# Try uploading smaller image
```

### "Can't sign up"
```bash
# Check email confirmation settings in Supabase
# Verify NEXT_PUBLIC_APP_URL is correct
# Check database migrations ran
```

### "Real-time not working"
```bash
# Ensure Supabase real-time is enabled
# Check browser console for errors
# Verify RLS policies in database
```

---

## Common Commands

```bash
# Development
pnpm dev              # Start dev server

# Building
pnpm build            # Build for production
pnpm start            # Run production build

# Linting
pnpm lint             # Check code quality

# Database
# Run migrations via Supabase dashboard SQL editor

# Deployment
vercel --prod         # Deploy to Vercel
```

---

## File Locations

| What | Where |
|------|-------|
| Pages | `app/**/*.tsx` |
| Components | `components/*.tsx` |
| Styles | `app/globals.css` |
| Utilities | `lib/utils/` |
| Database | Supabase dashboard |
| API Routes | `app/api/**/*.ts` |
| Types | `types/supabase.ts` |
| Migrations | `scripts/*.sql` |

---

## Feature Checklist

When testing, verify:

- [ ] Signup/Login works
- [ ] Profile visible after signup
- [ ] Can create lost item
- [ ] Can create found item
- [ ] Image uploads work
- [ ] Search filters items
- [ ] Map shows markers
- [ ] Can message other users
- [ ] Chat is real-time
- [ ] Profile editable
- [ ] Can logout

---

## Next Steps

1. **Complete Setup**: Follow full README.md
2. **Review Code**: Check `app/home/page.tsx` to understand structure
3. **Test All Features**: Go through each page
4. **Deploy**: Follow DEPLOYMENT.md for production
5. **Customize**: Update branding, colors, text

---

## Important URLs

- **App**: http://localhost:3000
- **Supabase**: https://supabase.com/dashboard
- **Vercel**: https://vercel.com/dashboard
- **Docs**: See README.md, API.md, DEPLOYMENT.md

---

## Key Features Explained

### Real-time Feed
New items appear instantly via Supabase subscriptions

### Location Tracking
Geolocation API gets user location, map shows all items

### Image Upload
Browser compression + Vercel Blob storage

### Messaging
Supabase real-time messages between users

### Search
Full-text search on title & description

### Trust Score
Tracked per user, visible in listings

---

## Support

- **Issues**: Check troubleshooting above
- **Docs**: See README.md, API.md
- **Email**: support@lostandfound.app

---

## Deployment Checklist

Before going live:
- [ ] Environment variables set in Vercel
- [ ] Database migrations ran
- [ ] Email confirmation working
- [ ] Images uploading
- [ ] Real-time updates work
- [ ] Mobile tested
- [ ] Lighthouse score 90+

---

**Ready to deploy?** Follow DEPLOYMENT.md for production setup!

Good luck! 🚀
