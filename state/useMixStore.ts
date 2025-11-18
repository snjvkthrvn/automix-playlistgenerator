import { create } from "zustand"
import { SpotifyTrack } from "@/lib/spotify"

interface MixState {
  tracks: SpotifyTrack[]
  addTrack: (track: SpotifyTrack) => void
  removeTrack: (trackId: string) => void
  reorderTracks: (fromIndex: number, toIndex: number) => void
  clearTracks: () => void
}

export const useMixStore = create<MixState>((set) => ({
  tracks: [],
  addTrack: (track) =>
    set((state) => {
      // Prevent duplicates
      if (state.tracks.some((t) => t.id === track.id)) {
        return state
      }
      return { tracks: [...state.tracks, track] }
    }),
  removeTrack: (trackId) =>
    set((state) => ({
      tracks: state.tracks.filter((t) => t.id !== trackId),
    })),
  reorderTracks: (fromIndex, toIndex) =>
    set((state) => {
      const newTracks = [...state.tracks]
      const [removed] = newTracks.splice(fromIndex, 1)
      newTracks.splice(toIndex, 0, removed)
      return { tracks: newTracks }
    }),
  clearTracks: () => set({ tracks: [] }),
}))

