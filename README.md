# Lost & Found Network

A full-stack web application prototype for posting lost and found items, browsing listings, and exploring location-aware matching and messaging workflows.

## Technology

- Next.js 16 and React 19
- TypeScript
- Supabase client integration
- Vercel Blob integration points
- Leaflet map components
- Tailwind CSS and Radix UI

## Run locally

Requires Node.js and npm.

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm start
```

Run linting:

```bash
npm run lint
```

## Configuration

Review `QUICKSTART.md`, `API.md`, and `DEPLOYMENT.md` for the current configuration requirements. Keep Supabase service-role keys, Blob tokens, and other secrets in server-side environment variables only. Never commit populated environment files.

## Prototype scope

The repository contains UI and API routes for authentication, item listings, uploads, maps, profiles, and chat-oriented workflows. The presence of these routes or UI components does not by itself prove that authentication, row-level security, authorization, location privacy, upload validation, or real-time messaging are correctly enforced in a deployed environment.

Before using real user data, independently verify:
- Supabase Row Level Security policies and ownership checks
- Server-side authorization on every mutation and upload route
- File type, size, and content validation
- Location precision and user-consent controls
- Rate limits, abuse reporting, and data-retention behavior

Do not publish private contact details, exact home locations, identity documents, or sensitive item information. Treat this repository as a prototype until the security and privacy controls have been reviewed and tested.
