import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { getSpotifyClient } from "@/lib/spotify"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatNumber } from "@/lib/utils"
import { Music, TrendingUp, Heart, Play } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session?.accessToken) {
    return null
  }

  const spotify = getSpotifyClient(session.accessToken as string)
  
  // Fetch user profile
  const user = await spotify.getMe()
  const userProfile = user.body

  // Fetch top tracks (limited for dashboard)
  const topTracks = await spotify.getMyTopTracks({ limit: 5 })
  
  // Fetch top artists (limited for dashboard)
  const topArtists = await spotify.getMyTopArtists({ limit: 5 })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to your MixPilot dashboard
        </p>
      </div>

      {/* User Profile Card */}
      <Card>
        <CardHeader>
          <CardTitle>Your Profile</CardTitle>
          <CardDescription>Your Spotify account information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage
                src={userProfile.images?.[0]?.url}
                alt={userProfile.display_name || "User"}
              />
              <AvatarFallback className="text-2xl">
                {userProfile.display_name?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold">
                {userProfile.display_name || "User"}
              </h2>
              <p className="text-muted-foreground">{userProfile.email}</p>
              <p className="text-sm text-muted-foreground">
                {formatNumber(userProfile.followers?.total || 0)} followers
              </p>
              {userProfile.external_urls?.spotify && (
                <a
                  href={userProfile.external_urls.spotify}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm text-spotify hover:underline"
                >
                  View on Spotify →
                </a>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Tracks</CardTitle>
            <Music className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{topTracks.body.total}</div>
            <p className="text-xs text-muted-foreground">
              Tracks in your top list
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Artists</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{topArtists.body.total}</div>
            <p className="text-xs text-muted-foreground">
              Artists in your top list
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
            <Play className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link href="/mix-explorer">
                <Button variant="outline" size="sm" className="w-full">
                  Explore Mixes
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Tracks Preview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Your Top Tracks</CardTitle>
              <CardDescription>
                Your most played tracks on Spotify
              </CardDescription>
            </div>
            <Link href="/mix-explorer">
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {topTracks.body.items.slice(0, 5).map((track, index) => (
              <div
                key={track.id}
                className="flex items-center gap-4 rounded-lg border p-3 hover:bg-accent"
              >
                <span className="text-sm font-medium text-muted-foreground">
                  {index + 1}
                </span>
                <div className="flex-1">
                  <p className="font-medium">{track.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {track.artists.map((a) => a.name).join(", ")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

