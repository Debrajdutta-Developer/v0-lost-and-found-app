# API Documentation

## Authentication Endpoints

### POST /api/auth/signup
Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "fullName": "John Doe",
  "phone": "+1 (555) 123-4567"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "user_metadata": {
      "full_name": "John Doe",
      "phone": "+1 (555) 123-4567"
    }
  },
  "message": "Check your email to confirm your account"
}
```

### POST /api/auth/login
Authenticate user with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "user": { /* user object */ },
  "session": { /* session object */ }
}
```

### POST /api/auth/logout
Logout current user.

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

## Image Upload Endpoints

### POST /api/upload
Upload image to Vercel Blob.

**Form Data:**
- file: File (image file)

**Response:**
```json
{
  "url": "https://blob-url-here.com/image.jpg"
}
```

### PUT /api/upload
Alternative upload method with form data.

**Form Data:**
- file: File

**Response:**
```json
{
  "url": "https://blob-url-here.com/image.jpg"
}
```

### DELETE /api/delete
Delete image from Vercel Blob.

**Request Body:**
```json
{
  "url": "https://blob-url-here.com/image.jpg"
}
```

**Response:**
```json
{
  "success": true
}
```

## Database API (Client-side)

### Items

#### Get Items Nearby
```typescript
import { getItemsNearby } from '@/lib/services/items'

const items = await getItemsNearby(40.7128, -74.006, 50)
```

#### Search Items
```typescript
import { searchItems } from '@/lib/services/items'

const results = await searchItems('iPhone', 'phone')
```

#### Get Item by ID
```typescript
import { getItemById } from '@/lib/services/items'

const item = await getItemById('item-id', 'lost')
```

### Real-time Subscriptions

#### Subscribe to Item Changes
```typescript
import { realtimeItems } from '@/lib/services/realtime'

const unsubscribe = realtimeItems.subscribe(
  (item) => console.log('New item:', item),
  (item) => console.log('Item updated:', item),
  (id) => console.log('Item deleted:', id)
)
```

## Utility Functions

### Helpers

#### Calculate Distance
```typescript
import { calculateDistance } from '@/lib/utils/helpers'

const km = calculateDistance(40.7128, -74.006, 40.7580, -73.9855)
```

#### Calculate Text Similarity
```typescript
import { calculateSimilarity } from '@/lib/utils/helpers'

const similarity = calculateSimilarity('iPhone 14', 'iPhone 14 Pro')
// Returns: 0.75
```

#### Format Date
```typescript
import { formatDate } from '@/lib/utils/helpers'

const formatted = formatDate(new Date())
// Returns: "2m ago", "1h ago", etc.
```

#### Validate Email
```typescript
import { isValidEmail } from '@/lib/utils/helpers'

const isValid = isValidEmail('user@example.com')
```

#### Validate Phone
```typescript
import { isValidPhone } from '@/lib/utils/helpers'

const isValid = isValidPhone('+1 (555) 123-4567')
```

### Image Utilities

#### Compress Image
```typescript
import { compressImage } from '@/lib/utils/image'

const file = new File([...], 'photo.jpg')
const compressed = await compressImage(file)
```

#### Upload Image
```typescript
import { uploadImage } from '@/lib/utils/image'

const url = await uploadImage(file, 'items')
```

#### Delete Image
```typescript
import { deleteImage } from '@/lib/utils/image'

await deleteImage('https://blob-url.com/image.jpg')
```

## Row Level Security Policies

All tables have RLS enabled with the following policies:

### profiles
- SELECT: Users can view any profile
- INSERT: Only on their own profile (via trigger)
- UPDATE: Only their own profile
- DELETE: Only their own profile

### lost_items
- SELECT: All authenticated users
- INSERT: Own items only
- UPDATE: Own items only
- DELETE: Own items only

### found_items
- SELECT: All authenticated users
- INSERT: Own items only
- UPDATE: Own items only
- DELETE: Own items only

### chats
- SELECT: Only participants
- INSERT: Authenticated users
- UPDATE: Only participants
- DELETE: Only participants

### messages
- SELECT: Chat participants
- INSERT: Chat participants
- UPDATE: Own messages
- DELETE: Own messages

## Error Handling

All API responses follow standard error format:

```json
{
  "error": "Error message here"
}
```

HTTP Status Codes:
- 200: Success
- 400: Bad request / validation error
- 401: Unauthorized
- 404: Not found
- 500: Server error

## Rate Limiting

Current limits (recommended for production):
- Auth endpoints: 5 requests/minute per IP
- Upload endpoints: 30 requests/minute per user
- General API: 100 requests/minute per user

Implement via Vercel middleware or external service.

## Examples

### Create Lost Item Post
```typescript
const { data, error } = await supabase
  .from('lost_items')
  .insert({
    user_id: userId,
    title: 'Black iPhone 14',
    description: 'Lost near Central Park',
    category: 'phone',
    image_url: imageUrl,
    latitude: 40.7829,
    longitude: -73.9654,
    address: 'Central Park, NY',
    status: 'active'
  })
```

### Start Chat
```typescript
const { data, error } = await supabase
  .from('chats')
  .insert({
    initiator_id: currentUserId,
    responder_id: otherUserId,
    lost_item_id: itemId
  })
```

### Send Message
```typescript
const { data, error } = await supabase
  .from('messages')
  .insert({
    chat_id: chatId,
    sender_id: userId,
    content: 'Hi, I found your iPhone!',
    seen: false
  })
```

### Update Profile
```typescript
const { data, error } = await supabase
  .from('profiles')
  .update({
    name: 'John Doe',
    bio: 'Helpful community member',
    phone: '+1 (555) 123-4567'
  })
  .eq('id', userId)
```

## Pagination

For large datasets, use pagination:

```typescript
const { data, error } = await supabase
  .from('lost_items')
  .select('*')
  .order('created_at', { ascending: false })
  .range(0, 49) // First 50 items
```

For next page:
```typescript
.range(50, 99) // Items 50-99
```

## Filtering

### By Category
```typescript
.eq('category', 'phone')
```

### By Status
```typescript
.eq('status', 'active')
```

### By User
```typescript
.eq('user_id', userId)
```

### Multiple Filters
```typescript
.eq('category', 'phone')
.eq('status', 'active')
.gt('created_at', '2025-01-01')
```

## Ordering

```typescript
// Newest first
.order('created_at', { ascending: false })

// Oldest first
.order('created_at', { ascending: true })

// By distance (requires client-side calculation)
.order('created_at', { ascending: false })
```

## Webhooks (Future)

Plan to implement webhooks for:
- Item posted
- Match found
- Chat started
- Item resolved

Contact: support@lostandfound.app for webhook beta access.
