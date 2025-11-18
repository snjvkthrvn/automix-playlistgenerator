"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { KEY_NAMES } from "@/lib/scoring"

interface FiltersProps {
  bpmRange: [number, number]
  onBpmChange: (range: [number, number]) => void
  energy: number
  onEnergyChange: (value: number) => void
  danceability: number
  onDanceabilityChange: (value: number) => void
  selectedKey?: number
  onKeyChange: (key: number | undefined) => void
}

export function Filters({
  bpmRange,
  onBpmChange,
  energy,
  onEnergyChange,
  danceability,
  onDanceabilityChange,
  selectedKey,
  onKeyChange,
}: FiltersProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>BPM Range</span>
              <span className="font-medium">
                {bpmRange[0]} - {bpmRange[1]}
              </span>
            </div>
            <Slider
              value={bpmRange}
              onValueChange={(value) => onBpmChange(value as [number, number])}
              min={60}
              max={200}
              step={1}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Energy</span>
              <span className="font-medium">{Math.round(energy * 100)}%</span>
            </div>
            <Slider
              value={[energy]}
              onValueChange={(value) => onEnergyChange(value[0])}
              min={0}
              max={1}
              step={0.01}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Danceability</span>
              <span className="font-medium">
                {Math.round(danceability * 100)}%
              </span>
            </div>
            <Slider
              value={[danceability]}
              onValueChange={(value) => onDanceabilityChange(value[0])}
              min={0}
              max={1}
              step={0.01}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Key</label>
            <Select
              value={selectedKey?.toString() || "any"}
              onValueChange={(value) =>
                onKeyChange(value === "any" ? undefined : parseInt(value))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Any Key" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Key</SelectItem>
                {KEY_NAMES.map((key, index) => (
                  <SelectItem key={index} value={index.toString()}>
                    {key}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

