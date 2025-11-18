"use client"

import { useState, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { TrackCard } from "@/components/track-card"
import { Filters } from "@/components/filters"
import { SpotifyTrack } from "@/lib/spotify"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { computeMixScore } from "@/lib/scoring"

async function fetchTopTracks() {
  const res = await fetch("/api/spotify/get-top-tracks?limit=50")
  if (!res.ok) throw new Error("Failed to fetch tracks")
  const data = await res.json()
  return data.tracks as SpotifyTrack[]
}

async function fetchAudioFeatures(trackIds: string[]) {
  if (trackIds.length === 0) return {}
  const res = await fetch(
    `/api/spotify/get-audio-features?ids=${trackIds.join(",")}`
  )
  if (!res.ok) return {}
  const data = await res.json()
  const features: Record<string, any> = {}
  data.audio_features?.forEach((f: any) => {
    if (f) features[f.id] = f
  })
  return features
}

export default function MixExplorerPage() {
  const [bpmRange, setBpmRange] = useState<[number, number]>([60, 200])
  const [energy, setEnergy] = useState(0.5)
  const [danceability, setDanceability] = useState(0.5)
  const [selectedKey, setSelectedKey] = useState<number | undefined>(undefined)

  const {
    data: tracks,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["top-tracks"],
    queryFn: fetchTopTracks,
  })

  const trackIds = tracks?.map((t) => t.id) || []
  const {
    data: audioFeatures,
    isLoading: loadingFeatures,
  } = useQuery({
    queryKey: ["audio-features", trackIds],
    queryFn: () => fetchAudioFeatures(trackIds),
    enabled: trackIds.length > 0,
  })

  // Filter tracks based on criteria
  const filteredTracks = tracks?.filter((track) => {
    const features = audioFeatures?.[track.id]
    if (!features) return true

    if (features.tempo) {
      if (features.tempo < bpmRange[0] || features.tempo > bpmRange[1]) {
        return false
      }
    }

    if (features.energy !== undefined) {
      if (Math.abs(features.energy - energy) > 0.3) {
        return false
      }
    }

    if (features.danceability !== undefined) {
      if (Math.abs(features.danceability - danceability) > 0.3) {
        return false
      }
    }

    if (selectedKey !== undefined && features.key !== undefined) {
      if (features.key !== selectedKey) {
        return false
      }
    }

    return true
  })

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-destructive">Failed to load tracks</p>
          <Button
            onClick={() => window.location.reload()}
            className="mt-4"
            variant="outline"
          >
            Retry
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mix Explorer</h1>
        <p className="text-muted-foreground">
          Discover tracks that mix perfectly with your favorites
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Filters
            bpmRange={bpmRange}
            onBpmChange={setBpmRange}
            energy={energy}
            onEnergyChange={setEnergy}
            danceability={danceability}
            onDanceabilityChange={setDanceability}
            selectedKey={selectedKey}
            onKeyChange={setSelectedKey}
          />
        </div>

        <div className="lg:col-span-3">
          {isLoading || loadingFeatures ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square w-full" />
              ))}
            </div>
          ) : filteredTracks && filteredTracks.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTracks.map((track) => {
                const features = audioFeatures?.[track.id]
                const mixScore = computeMixScore(track)
                return (
                  <TrackCard
                    key={track.id}
                    track={track}
                    mixScore={mixScore}
                    audioFeatures={features}
                  />
                )
              })}
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-lg border">
              <p className="text-muted-foreground">
                No tracks match your filters. Try adjusting your criteria.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

