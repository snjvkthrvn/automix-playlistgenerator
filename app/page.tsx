"use client"

import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { signIn } from "next-auth/react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "authenticated" && session) {
      router.push("/dashboard")
    }
  }, [session, status, router])

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-spotify/20 via-background to-background p-4">
      <div className="w-full max-w-2xl space-y-8 text-center">
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
            MixPilot
          </h1>
          <p className="text-xl text-muted-foreground">
            Your Spotify Auto-Mix Companion
          </p>
          <p className="text-muted-foreground">
            Find tracks that mix the best using Spotify&apos;s own algorithm.
            Discover perfect transitions based on BPM, key, energy, and more.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Button
            size="lg"
            variant="spotify"
            className="w-full sm:w-auto"
            onClick={() => signIn("spotify", { callbackUrl: "/dashboard" })}
          >
            Sign in with Spotify
          </Button>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          <div className="rounded-lg border bg-card p-6">
            <h3 className="mb-2 font-semibold">Mix Explorer</h3>
            <p className="text-sm text-muted-foreground">
              Discover tracks that mix perfectly with your favorites
            </p>
          </div>
          <div className="rounded-lg border bg-card p-6">
            <h3 className="mb-2 font-semibold">Playlist Builder</h3>
            <p className="text-sm text-muted-foreground">
              Build playlists with real-time mix compatibility scores
            </p>
          </div>
          <div className="rounded-lg border bg-card p-6">
            <h3 className="mb-2 font-semibold">Smart Recommendations</h3>
            <p className="text-sm text-muted-foreground">
              Get suggestions based on BPM, key, and energy matching
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

