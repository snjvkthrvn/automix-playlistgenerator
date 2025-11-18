# MixPilot Setup Guide

This guide will walk you through setting up MixPilot for local development and deployment.

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or cloud-based like Supabase)
- Spotify Developer Account

## Step 1: Clone and Install Dependencies

```bash
# Navigate to project directory
cd automix-playlistgenerator

# Install dependencies
npm install
```

## Step 2: Set Up Spotify Developer App

1. **Go to Spotify Developer Dashboard**
   - Visit: https://developer.spotify.com/dashboard
   - Log in with your Spotify account

2. **Create a New App**
   - Click "Create app"
   - Fill in the details:
     - **App name**: MixPilot (or your preferred name)
     - **App description**: DJ mix companion app
     - **Redirect URI**: `http://localhost:3000/api/auth/callback/spotify`
     - **APIs used**: Web API
   - Accept Spotify's Developer Terms of Service
   - Click "Save"

3. **Get Your Credentials**
   - Click "Settings" in your new app
   - Copy **Client ID** and **Client Secret**
   - Keep these safe! You'll need them for the next step

4. **Add Redirect URIs for Production (later)**
   - For production deployment, add your production URL:
     - Example: `https://your-app.vercel.app/api/auth/callback/spotify`

## Step 3: Configure Environment Variables

1. **Copy the example environment file**
   ```bash
   cp .env.local.example .env.local
   ```

2. **Edit `.env.local` with your values**
   ```env
   # Spotify API Credentials (from Step 2)
   SPOTIFY_CLIENT_ID=your_actual_client_id_here
   SPOTIFY_CLIENT_SECRET=your_actual_client_secret_here
   SPOTIFY_REDIRECT_URI=http://localhost:3000/api/auth/callback/spotify

   # NextAuth Configuration
   NEXTAUTH_URL=http://localhost:3000

   # NextAuth Secret (generate a random string)
   NEXTAUTH_SECRET=your_generated_secret_here

   # Database URL
   DATABASE_URL=postgresql://user:password@localhost:5432/mixpilot?schema=public
   ```

3. **Generate NEXTAUTH_SECRET**

   Run one of these commands:
   ```bash
   # Option 1: Using openssl
   openssl rand -base64 32

   # Option 2: Using Node.js
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

   Copy the output and paste it as your `NEXTAUTH_SECRET` value.

## Step 4: Set Up Database

### Option A: Local PostgreSQL

1. **Install PostgreSQL** (if not already installed)
   - macOS: `brew install postgresql`
   - Ubuntu: `sudo apt-get install postgresql`
   - Windows: Download from https://www.postgresql.org/download/

2. **Create Database**
   ```bash
   # Connect to PostgreSQL
   psql postgres

   # Create database and user
   CREATE DATABASE mixpilot;
   CREATE USER mixpilot_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE mixpilot TO mixpilot_user;
   \q
   ```

3. **Update DATABASE_URL**
   ```env
   DATABASE_URL=postgresql://mixpilot_user:your_password@localhost:5432/mixpilot?schema=public
   ```

### Option B: Supabase (Recommended for Production)

1. **Create Supabase Project**
   - Visit: https://supabase.com
   - Create a new project
   - Wait for project to initialize (~2 minutes)

2. **Get Database URL**
   - Go to Project Settings → Database
   - Find "Connection string" → "URI"
   - Copy the connection string
   - Replace `[YOUR-PASSWORD]` with your database password

3. **Update DATABASE_URL**
   ```env
   DATABASE_URL=postgresql://postgres.xxx:[YOUR-PASSWORD]@aws-0-us-west-1.pooler.supabase.com:5432/postgres
   ```

## Step 5: Initialize Database Schema

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database (creates tables)
npm run db:push

# (Optional) Open Prisma Studio to view your database
npm run db:studio
```

## Step 6: Run Development Server

```bash
npm run dev
```

Your app should now be running at: http://localhost:3000

## Step 7: Test the Integration

1. **Open the app**: Navigate to http://localhost:3000
2. **Sign in with Spotify**: Click the login button
3. **Authorize the app**: Grant permissions to MixPilot
4. **Test features**:
   - Dashboard should show your Spotify profile
   - Mix Explorer should display your top tracks with mix scores
   - Playlist Builder search should return tracks with accurate mix scores
   - Filters should work correctly

### Verify Mix Scores are Working

- **Before fix**: All tracks showed score of 50
- **After fix**: Tracks should show varied scores (0-100) based on:
  - BPM (ideal: 120-130 BPM)
  - Energy level (higher is better for DJing)
  - Danceability (higher is better for DJing)

## Troubleshooting

### "Unauthorized" Error
- Verify your Spotify credentials are correct in `.env.local`
- Make sure redirect URI matches exactly: `http://localhost:3000/api/auth/callback/spotify`
- Restart the dev server after changing `.env.local`

### Database Connection Error
- Check your `DATABASE_URL` is correct
- Verify database is running (for local PostgreSQL)
- For Supabase, check you replaced `[YOUR-PASSWORD]`

### Mix Scores All Show 50
- Audio features are missing from API responses
- Check browser console for errors
- Verify you've pulled latest code with enrichment changes

### Import/Module Errors
- Run `npm install` again
- Delete `node_modules` and `.next` folders, then run `npm install`

## Production Deployment (Vercel)

1. **Push Code to GitHub**
   ```bash
   git add .
   git commit -m "Setup MixPilot for production"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Go to https://vercel.com
   - Import your GitHub repository
   - Add environment variables (all from `.env.local`)
   - Click "Deploy"

3. **Update Spotify Redirect URI**
   - Go to Spotify Developer Dashboard
   - Add your Vercel URL: `https://your-app.vercel.app/api/auth/callback/spotify`

4. **Update Environment Variables**
   - In Vercel dashboard, update:
     - `NEXTAUTH_URL=https://your-app.vercel.app`
     - `SPOTIFY_REDIRECT_URI=https://your-app.vercel.app/api/auth/callback/spotify`
   - Redeploy

## Required Spotify Scopes

MixPilot requests these Spotify permissions:
- `user-read-email` - Read user profile
- `user-read-private` - Read user details
- `user-top-read` - Access top tracks and artists
- `playlist-modify-public` - Create public playlists
- `playlist-modify-private` - Create private playlists

These are configured in `/app/api/auth/[...nextauth]/route.ts`

## Next Steps

- Explore the Mix Explorer with filters
- Build playlists in Playlist Builder
- Test the drag-and-drop reordering
- Create a Spotify playlist from your mix

## Support

If you encounter issues:
1. Check this guide's Troubleshooting section
2. Review the README.md for feature documentation
3. Check the console for error messages
4. Verify all environment variables are set correctly

Happy mixing! 🎵
