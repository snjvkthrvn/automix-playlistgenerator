"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Trash2, Edit, Music } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"

interface SavedMix {
  id: string
  name: string
  trackIds: string[]
  createdAt: string
  updatedAt: string
}

async function fetchSavedMixes(): Promise<SavedMix[]> {
  const res = await fetch("/api/saved-mixes")
  if (!res.ok) throw new Error("Failed to fetch saved mixes")
  const data = await res.json()
  return data.mixes
}

async function deleteSavedMix(id: string) {
  const res = await fetch(`/api/saved-mixes/${id}`, {
    method: "DELETE",
  })
  if (!res.ok) throw new Error("Failed to delete mix")
}

async function updateSavedMix(id: string, name: string) {
  const res = await fetch(`/api/saved-mixes/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  })
  if (!res.ok) throw new Error("Failed to update mix")
}

export default function SavedMixesPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [editingMix, setEditingMix] = useState<SavedMix | null>(null)
  const [editName, setEditName] = useState("")

  const {
    data: mixes,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["saved-mixes"],
    queryFn: fetchSavedMixes,
  })

  const deleteMutation = useMutation({
    mutationFn: deleteSavedMix,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-mixes"] })
      toast({
        title: "Success",
        description: "Mix deleted successfully",
      })
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete mix",
        variant: "destructive",
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      updateSavedMix(id, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-mixes"] })
      toast({
        title: "Success",
        description: "Mix updated successfully",
      })
      setEditingMix(null)
      setEditName("")
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update mix",
        variant: "destructive",
      })
    },
  })

  const handleEdit = (mix: SavedMix) => {
    setEditingMix(mix)
    setEditName(mix.name)
  }

  const handleSaveEdit = () => {
    if (editingMix && editName.trim()) {
      updateMutation.mutate({ id: editingMix.id, name: editName.trim() })
    }
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-destructive">Failed to load saved mixes</p>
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
        <h1 className="text-3xl font-bold">Saved Mixes</h1>
        <p className="text-muted-foreground">
          Manage your saved mix configurations
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : mixes && mixes.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mixes.map((mix) => (
            <Card key={mix.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="line-clamp-1">{mix.name}</CardTitle>
                    <CardDescription>
                      {mix.trackIds.length} tracks
                    </CardDescription>
                  </div>
                  <Music className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-4">
                  Created: {new Date(mix.createdAt).toLocaleDateString()}
                </p>
                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(mix)}
                        className="flex-1"
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Mix</DialogTitle>
                        <DialogDescription>
                          Update the name of your saved mix.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="edit-name">Mix Name</Label>
                          <Input
                            id="edit-name"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Enter mix name"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setEditingMix(null)
                            setEditName("")
                          }}
                        >
                          Cancel
                        </Button>
                        <Button onClick={handleSaveEdit}>Save</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      if (
                        confirm(
                          `Are you sure you want to delete "${mix.name}"?`
                        )
                      ) {
                        deleteMutation.mutate(mix.id)
                      }
                    }}
                    className="flex-1"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed">
          <div className="text-center">
            <Music className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No saved mixes yet. Create a mix in the Playlist Builder to save
              it here.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

