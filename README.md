# Lost & Found Network - Setup Guide

## Overview
Lost & Found Network is a full-stack Progressive Web App built with Next.js, Supabase, and Vercel Blob. It connects people who lost items with people who found items using GPS-based detection, search & match systems, and real-time updates.

## Features

### Core Features
- ✅ Email & Phone Authentication (Supabase Auth)
- ✅ User Profiles with Photos & Trust Scores
- ✅ Lost & Found Item Posting
- ✅ Real-time Home Feed with Filtering & Search
- ✅ Interactive Map with Location-based Markers
- ✅ Real-time Chat System (1-to-1 Messaging)
- ✅ Image Upload & Compression (Vercel Blob)
- ✅ Trust & Reputation System
- ✅ Responsive Mobile-First Design

### Advanced Features
- Location-based ranking algorithm
- Text similarity matching for finding duplicates
- Real-time database synchronization
- Row Level Security (RLS) for data protection
- Automatic profile creation on signup

## Technology Stack

**Frontend:**
- Next.js 16 (React 19)
- TypeScript
- Tailwind CSS v4
- Shadcn/UI Components
- Lucide Icons
- Leaflet Maps

**Backend:**
- Supabase (PostgreSQL Database)
- Supabase Auth
- Supabase Real-time Listeners
- Vercel Blob (Image Storage)

**Integrations:**
- Supabase (Database + Auth)
- Vercel Blob (File Storage)
- OpenStreetMap (Map Tiles)
- Nominatim Geocoding (Address Reverse Lookup)

## Project Structure

```
lost-found-network/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── auth/
│   │   ├── login/page.tsx      # Login page
│   │   └── signup/page.tsx     # Signup page
│   ├── home/page.tsx           # Home feed with search/filters
│   ├── post/page.tsx           # Create lost/found item post
│   ├── map/page.tsx            # Map view with markers
│   ├── chats/page.tsx          # Real-time messaging
│   ├── profile/page.tsx        # User profile & settings
│   ├── items/
│   │   └── [itemType]/[id]/page.tsx  # Item detail view
│   ├── api/
│   │   ├── auth/               # Authentication endpoints
│   │   ├── upload/route.ts     # Image upload
│   │   └── delete/route.ts     # Image deletion
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles
├── components/
│   ├── ItemCard.tsx            # Item display component
│   ├── Map.tsx                 # Leaflet map component
│   └── ui/                     # Shadcn UI components
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Browser client
│   │   ├── server.ts           # Server client
│   │   └── middleware.ts       # Session middleware
│   ├── services/
│   │   ├── items.ts            # Item queries
│   │   └── realtime.ts         # Real-time subscriptions
│   ├── utils/
│   │   ├── helpers.ts          # General utilities
│   │   └── image.ts            # Image handling
│   └── utils.ts                # Tailwind class utilities
├── types/
│   └── supabase.ts             # TypeScript types
├── middleware.ts               # Auth middleware
├── scripts/
│   ├── 001_create_schema.sql   # Database schema
│   ├── 002_enable_rls.sql      # RLS policies
│   └── 003_profile_trigger.sql # Profile creation trigger
└── public/                     # Static assets
```

## Database Schema

### profiles
- id (UUID, PK, FK to auth.users)
- name (Text)
- email (Text)
- phone (Text)
- photo_url (Text)
- bio (Text)
- trust_score (Integer, default 50)
- created_at (Timestamp)
- updated_at (Timestamp)

### lost_items
- id (UUID, PK)
- user_id (UUID, FK)
- title (Text)
- description (Text)
- category (Text)
- image_url (Text)
- latitude (Float)
- longitude (Float)
- address (Text)
- status (Text: 'active', 'resolved')
- created_at (Timestamp)
- updated_at (Timestamp)

### found_items
- id (UUID, PK)
- user_id (UUID, FK)
- title (Text)
- description (Text)
- category (Text)
- image_url (Text)
- latitude (Float)
- longitude (Float)
- address (Text)
- status (Text: 'active', 'claimed')
- created_at (Timestamp)
- updated_at (Timestamp)

### chats
- id (UUID, PK)
- lost_item_id (UUID, FK, nullable)
- found_item_id (UUID, FK, nullable)
- initiator_id (UUID, FK)
- responder_id (UUID, FK)
- created_at (Timestamp)
- updated_at (Timestamp)

### messages
- id (UUID, PK)
- chat_id (UUID, FK)
- sender_id (UUID, FK)
- content (Text)
- seen (Boolean)
- created_at (Timestamp)

### reports
- id (UUID, PK)
- reported_user_id (UUID, FK)
- reporter_id (UUID, FK)
- reason (Text)
- description (Text)
- created_at (Timestamp)

### successful_returns
- id (UUID, PK)
- lost_item_id (UUID, FK)
- found_item_id (UUID, FK)
- finder_id (UUID, FK)
- owner_id (UUID, FK)
- created_at (Timestamp)

## Setup Instructions

### 1. Prerequisites
- Node.js 18+
- pnpm package manager
- Supabase project
- Vercel Blob storage
- GitHub account (optional, for deployment)

### 2. Clone & Install

```bash
# Clone the repository
git clone <repository-url>
cd lost-found-network

# Install dependencies
pnpm install
```

### 3. Environment Variables

Create a `.env.local` file in the project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Vercel Blob
BLOB_READ_WRITE_TOKEN=your-blob-token

# App URL (for auth redirects)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Database Setup

The database schema is automatically set up through SQL migrations. The migrations are found in `/scripts/`:

1. `001_create_schema.sql` - Creates all tables with indexes
2. `002_enable_rls.sql` - Enables Row Level Security policies
3. `003_profile_trigger.sql` - Creates automatic profile creation trigger

These are executed when you click "Run Migration" in the Supabase integration.

### 5. Run Development Server

```bash
pnpm dev
```

Visit `http://localhost:3000` to see the app.

### 6. Build & Deploy

#### Local Build
```bash
pnpm build
pnpm start
```

#### Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Follow the prompts to connect your GitHub repository and deploy.

## User Flows

### Authentication Flow
1. User lands on landing page
2. Click "Get Started" → Signup page
3. Enter email, password, name, phone
4. Profile automatically created via database trigger
5. Confirm email (if email confirmation enabled)
6. Redirected to home feed

### Posting an Item
1. Click "Post Item" button
2. Select "Lost" or "Found"
3. Fill in title, description, category
4. Get GPS location automatically
5. Upload optional image
6. Submit → Item appears in feed in real-time

### Finding Items
1. Browse home feed with search & filters
2. Or view map for location-based visualization
3. Click item to see details
4. Click "Send Message" to contact poster
5. Chat via real-time messaging system

### Chat System
1. Access Messages tab
2. Chats sorted by recent activity
3. Real-time message delivery
4. Message read status tracking

### Profile Management
1. Click profile icon
2. View trust score, items posted, items found
3. Edit profile photo, bio, contact info
4. See trust score history

## Security Features

### Authentication
- Email/password signup with Supabase
- Session-based authentication
- Automatic logout on token expiration
- Secure password hashing (bcrypt via Supabase)

### Data Privacy
- Row Level Security (RLS) policies
- Users can only access their own data
- Only authorized users can message each other
- Post owners can only edit/delete their posts

### Image Security
- Private Vercel Blob storage for user uploads
- Image compression before upload
- Malicious upload prevention via MIME type check

### API Security
- Protected routes with middleware
- CORS configuration
- Rate limiting recommended for production

## Performance Optimizations

### Frontend
- Next.js image optimization
- Code splitting & lazy loading
- Server-side rendering for SEO
- Real-time subscriptions for instant updates
- Offline support with caching

### Backend
- Database indexes on frequently queried columns
- Pagination for large datasets
- Image compression before storage
- Connection pooling with Supabase

## Scaling Considerations

### Current Limits
- Single Supabase project (PostgreSQL)
- Real-time listeners limited to 100 concurrent subscriptions
- Blob storage unlimited but costs apply

### Scale Up Path
1. Implement caching layer (Redis via Upstash)
2. Add search indexing (PostgreSQL full-text search)
3. Implement rate limiting (Vercel Middleware)
4. Add CDN for images (Vercel Edge Network)
5. Implement background jobs (Vercel Cron or Bull)

## Troubleshooting

### Auth Issues
- Verify Supabase URL and keys in `.env.local`
- Check email confirmation settings in Supabase dashboard
- Clear browser cookies and retry

### Database Issues
- Verify migrations ran successfully in Supabase
- Check RLS policies allow authenticated users
- Verify user IDs in Supabase auth.users table

### Image Upload Issues
- Check Blob token in environment variables
- Verify file size under 50MB
- Check MIME type is valid image format

### Real-time Not Working
- Verify Supabase real-time is enabled
- Check browser websocket connectivity
- Monitor Supabase dashboard for errors

## Development Commands

```bash
# Development
pnpm dev

# Build
pnpm build

# Production
pnpm start

# Linting
pnpm lint

# Type check
pnpm tsc --noEmit
```

## Future Enhancements

1. **AI-Powered Matching**
   - Image similarity matching using ML
   - Auto-categorization of items
   - Spam detection

2. **Advanced Features**
   - Item recovery success stories
   - Reward system for finders
   - Insurance integration
   - Police report integration

3. **Social Features**
   - Item wishlists
   - User reviews & ratings
   - Community forums
   - Push notifications

4. **Analytics**
   - Item recovery rates
   - User engagement metrics
   - Geographic hotspots
   - Category trends

## Support & Contact

For issues or questions:
- GitHub Issues: [Link]
- Email: support@lostandfound.app
- Twitter: @LostFoundApp

## License

MIT License - See LICENSE file for details

## Contributing

Contributions welcome! Please read CONTRIBUTING.md for guidelines.

---

**Happy item hunting!** 🔍✓
