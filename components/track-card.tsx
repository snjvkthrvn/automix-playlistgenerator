"use client"

import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { SpotifyTrack } from "@/lib/spotify"
import { formatKey as formatKeyName } from "@/lib/scoring"
import { Badge } from "@/components/ui/badge"

interface TrackCardProps {
  track: SpotifyTrack
  mixScore?: number
  audioFeatures?: {
    tempo?: number
    key?: number
    mode?: number
    energy?: number
    danceability?: number
  }
  onAdd?: (track: SpotifyTrack) => void
  showAddButton?: boolean
}

export function TrackCard({
  track,
  mixScore,
  audioFeatures,
  onAdd,
  showAddButton = false,
}: TrackCardProps) {
  const imageUrl = track.album.images[0]?.url || "/placeholder-album.png"
  const artistNames = track.artists.map((a) => a.name).join(", ")

  return (
    <Card className="group overflow-hidden transition-all hover:shadow-lg">
      <div className="relative aspect-square w-full overflow-hidden">
        <Image
          src={imageUrl}
          alt={track.album.name}
          fill
          className="object-cover transition-transform group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        {mixScore !== undefined && (
          <div className="absolute right-2 top-2">
            <Badge
              variant="secondary"
              className="bg-black/70 text-white backdrop-blur-sm"
            >
              {mixScore}/100
            </Badge>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="truncate font-semibold">{track.name}</h3>
        <p className="truncate text-sm text-muted-foreground">{artistNames}</p>
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
          {audioFeatures?.tempo && (
            <span>BPM: {Math.round(audioFeatures.tempo)}</span>
          )}
          {audioFeatures?.key !== undefined && audioFeatures?.mode !== undefined && (
            <span>
              Key: {formatKeyName(audioFeatures.key, audioFeatures.mode)}
            </span>
          )}
          {audioFeatures?.energy !== undefined && (
            <span>Energy: {(audioFeatures.energy * 100).toFixed(0)}%</span>
          )}
          {audioFeatures?.danceability !== undefined && (
            <span>
              Dance: {(audioFeatures.danceability * 100).toFixed(0)}%
            </span>
          )}
        </div>
        {showAddButton && onAdd && (
          <button
            onClick={() => onAdd(track)}
            className="mt-2 w-full rounded-md bg-spotify px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-spotify-hover"
          >
            Add to Mix
          </button>
        )}
      </CardContent>
    </Card>
  )
}

