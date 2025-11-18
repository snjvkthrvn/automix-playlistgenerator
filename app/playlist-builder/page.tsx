"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useMixStore } from "@/state/useMixStore"
import { TrackCard } from "@/components/track-card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SpotifyTrack } from "@/lib/spotify"
import { computeMixScore } from "@/lib/scoring"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Trash2, Plus } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

async function searchTracks(query: string) {
  if (!query.trim()) return []
  const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(query)}&type=track&limit=20`)
  if (!res.ok) return []
  const data = await res.json()
  return data.tracks as SpotifyTrack[]
}

function SortableTrackItem({
  track,
  index,
  onRemove,
}: {
  track: SpotifyTrack
  index: number
  onRemove: (id: string) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: track.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const mixScore = computeMixScore(track)

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-4 rounded-lg border bg-card p-4"
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="h-5 w-5 text-muted-foreground" />
      </div>
      <span className="text-sm font-medium text-muted-foreground">
        {index + 1}
      </span>
      <div className="flex-1">
        <p className="font-medium">{track.name}</p>
        <p className="text-sm text-muted-foreground">
          {track.artists.map((a) => a.name).join(", ")}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-medium">Mix Score: {mixScore}/100</p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onRemove(track.id)}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  )
}

export default function PlaylistBuilderPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [playlistName, setPlaylistName] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const { toast } = useToast()

  const { tracks, addTrack, removeTrack, reorderTracks, clearTracks } =
    useMixStore()

  const {
    data: searchResults,
    isLoading: searching,
    refetch: searchTracks,
  } = useQuery({
    queryKey: ["search-tracks", searchQuery],
    queryFn: () => searchTracks(searchQuery),
    enabled: false,
  })

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = tracks.findIndex((t) => t.id === active.id)
      const newIndex = tracks.findIndex((t) => t.id === over.id)
      reorderTracks(oldIndex, newIndex)
    }
  }

  const handleSearch = () => {
    if (searchQuery.trim()) {
      searchTracks()
    }
  }

  const handleCreatePlaylist = async () => {
    if (!playlistName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a playlist name",
        variant: "destructive",
      })
      return
    }

    if (tracks.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one track",
        variant: "destructive",
      })
      return
    }

    setIsCreating(true)
    try {
      const res = await fetch("/api/spotify/create-playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: playlistName,
          description: `Created with MixPilot - ${new Date().toLocaleDateString()}`,
          public: false,
          trackIds: tracks.map((t) => t.id),
        }),
      })

      if (!res.ok) {
        throw new Error("Failed to create playlist")
      }

      const data = await res.json()
      toast({
        title: "Success!",
        description: "Playlist created successfully",
      })

      // Clear the mix
      clearTracks()
      setPlaylistName("")

      // Open playlist in new tab
      if (data.playlist?.external_urls?.spotify) {
        window.open(data.playlist.external_urls.spotify, "_blank")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create playlist",
        variant: "destructive",
      })
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Playlist Builder</h1>
        <p className="text-muted-foreground">
          Build playlists with real-time mix compatibility scores
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {/* Search */}
          <Card>
            <CardHeader>
              <CardTitle>Search Tracks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Search for tracks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch()
                  }}
                />
                <Button onClick={handleSearch} disabled={searching}>
                  Search
                </Button>
              </div>

              {searching && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Searching...
                </p>
              )}

              {searchResults && searchResults.length > 0 && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {searchResults.map((track) => (
                    <TrackCard
                      key={track.id}
                      track={track}
                      mixScore={computeMixScore(track)}
                      showAddButton
                      onAdd={addTrack}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Mix List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Your Mix ({tracks.length} tracks)</CardTitle>
                {tracks.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearTracks}
                  >
                    Clear All
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {tracks.length === 0 ? (
                <div className="flex h-32 items-center justify-center rounded-lg border border-dashed">
                  <p className="text-muted-foreground">
                    No tracks added yet. Search and add tracks to build your mix.
                  </p>
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={tracks.map((t) => t.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-2">
                      {tracks.map((track, index) => (
                        <SortableTrackItem
                          key={track.id}
                          track={track}
                          index={index}
                          onRemove={removeTrack}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create Playlist</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="playlist-name">Playlist Name</Label>
                <Input
                  id="playlist-name"
                  placeholder="My Awesome Mix"
                  value={playlistName}
                  onChange={(e) => setPlaylistName(e.target.value)}
                />
              </div>
              <Button
                className="w-full"
                variant="spotify"
                onClick={handleCreatePlaylist}
                disabled={isCreating || tracks.length === 0}
              >
                {isCreating ? "Creating..." : "Create Spotify Playlist"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

