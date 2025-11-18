# MixPilot – Spotify Auto-Mix Companion

A full-stack Next.js application that helps users find tracks that mix the best using Spotify's own algorithm (BPM, key, energy, danceability, etc.). MixPilot is designed to work alongside Spotify's Auto-Mix feature by helping users discover tracks with optimal mixing compatibility.

## 🚀 Features

- **Authentication**: Secure Spotify OAuth integration with NextAuth.js
- **Mix Explorer**: Discover tracks with advanced filtering (BPM, key, energy, danceability)
- **Playlist Builder**: Build playlists with real-time mix compatibility scores and drag-and-drop reordering
- **Saved Mixes**: Save and manage your mix configurations
- **Dashboard**: View your Spotify profile, top tracks, and quick stats
- **Dark Mode**: Beautiful dark theme with light mode support

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: React 19 + Server Components
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Components**: ShadCN UI
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **Authentication**: NextAuth.js (Spotify Provider)
- **Database**: Prisma ORM with PostgreSQL/Supabase
- **Deployment**: Vercel Ready

## 📋 Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Spotify Developer Account
- PostgreSQL database (local or Supabase)

## 🔧 Setup Instructions

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd automix-playlistgenerator
npm install
```

### 2. Spotify App Setup

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Add redirect URI: `http://localhost:3000/api/auth/callback/spotify`
4. Copy your Client ID and Client Secret

### 3. Environment Variables

Create a `.env.local` file in the root directory:

```env
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
SPOTIFY_REDIRECT_URI=http://localhost:3000/api/auth/callback/spotify

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret

DATABASE_URL=postgresql://user:password@localhost:5432/mixpilot?schema=public
```

Generate `NEXTAUTH_SECRET`:
```bash
openssl rand -base64 32
```

### 4. Database Setup

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# (Optional) Open Prisma Studio to view data
npm run db:studio
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
/app
  /(dashboard)          # Protected dashboard routes
    /dashboard          # Main dashboard
    /mix-explorer      # Track discovery with filters
    /playlist-builder  # Playlist creation tool
    /saved             # Saved mixes management
    /settings           # User settings
  /api                 # API routes
    /auth              # NextAuth configuration
    /spotify           # Spotify API wrappers
    /saved-mixes       # Saved mixes CRUD
/components
  /ui                  # ShadCN UI components
  /layout              # Layout components (Sidebar, Header)
  /track-card.tsx      # Track display component
  /filters.tsx          # Filter panel component
/lib
  /spotify.ts          # Spotify API client
  /auth.ts             # Auth utilities
  /scoring.ts          # Mix scoring algorithm (placeholder)
  /prisma.ts           # Prisma client
/state
  /useMixStore.ts      # Zustand store for playlist builder
/prisma
  /schema.prisma       # Database schema
```

## 🎯 Key Features Explained

### Mix Explorer
- Fetches user's top tracks from Spotify
- Displays tracks with BPM, key, energy, and danceability
- Advanced filtering with sliders and dropdowns
- Real-time mix compatibility scoring

### Playlist Builder
- Search for tracks using Spotify's search API
- Add tracks to a mix candidate list
- Drag-and-drop reordering with dnd-kit
- Real-time mix scores for each track
- Create Spotify playlists directly from the app

### Saved Mixes
- Save mix configurations to database
- Edit, delete, and rename saved mixes
- Persistent storage with Prisma

## 🔐 Spotify Scopes

The app requests the following Spotify scopes:
- `user-read-private`
- `user-read-email`
- `user-top-read`
- `playlist-read-private`
- `playlist-modify-private`
- `playlist-modify-public`
- `user-library-read`

## 🚢 Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Database Setup (Production)

For production, use a managed PostgreSQL database:
- **Supabase**: Free tier available, easy setup
- **Vercel Postgres**: Integrated with Vercel
- **Railway**: Simple PostgreSQL hosting

Update `DATABASE_URL` in your production environment.

## 📝 Notes

- The mix scoring algorithm in `/lib/scoring.ts` is currently a placeholder. Replace it with your real algorithm that considers BPM transitions, key compatibility, energy curves, etc.
- All API routes include proper error handling and authentication checks
- The app is fully responsive and works on mobile, tablet, and desktop
- Dark mode is enabled by default but can be toggled in settings

## 🤝 Contributing

This is a production-ready starter template. Feel free to:
- Implement a real mix scoring algorithm
- Add more filtering options
- Enhance the UI/UX
- Add playlist import/export features
- Integrate with other music services

## 📄 License

MIT License - feel free to use this project for your own purposes.

---

**Built with ❤️ using Next.js, TypeScript, and Spotify Web API**

