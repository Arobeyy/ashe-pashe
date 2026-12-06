"use client"

import * as React from "react"
import { TileLayer, Marker, useMap, useMapEvents } from "react-leaflet"
import { SafeMapContainer } from "@/components/common/SafeMapContainer"
import L from "leaflet"
import { LocateFixed, Navigation, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type LocationPickerMapProps = {
  latitude: number
  longitude: number
  onChange: (lat: number, lng: number, suggestedArea?: string) => void
  dict?: Dictionary
  lang?: string
  className?: string
}

const DHAKA_PRESETS = [
  { name: "Dhanmondi", lat: 23.7461, lng: 90.3742 },
  { name: "Mirpur", lat: 23.8041, lng: 90.3667 },
  { name: "Banani", lat: 23.7937, lng: 90.4066 },
  { name: "Gulshan", lat: 23.7925, lng: 90.4167 },
  { name: "Uttara", lat: 23.8759, lng: 90.3795 },
  { name: "Bashundhara", lat: 23.8151, lng: 90.4255 },
  { name: "Farmgate", lat: 23.757, lng: 90.3888 },
  { name: "Nilkhet / DU", lat: 23.7337, lng: 90.3928 },
]

const createPickerPinIcon = () =>
  L.divIcon({
    className: "custom-picker-pin",
    html: `
      <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; cursor: grab;">
        <span style="position: absolute; width: 100%; height: 100%; border-radius: 9999px; background-color: var(--primary); opacity: 0.3; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>
        <div style="position: relative; width: 22px; height: 22px; border-radius: 9999px; background-color: var(--primary); border: 3px solid white; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
          <div style="width: 6px; height: 6px; border-radius: 9999px; background-color: white;"></div>
        </div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  })

function MapViewController({ center }: { center: [number, number] }) {
  const map = useMap()
  React.useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true })
  }, [center, map])
  return null
}

function MapClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

export default function LocationPickerMap({
  latitude,
  longitude,
  onChange,
  dict,
  className = "",
}: LocationPickerMapProps) {
  const [isLocating, setIsLocating] = React.useState(false)
  const markerRef = React.useRef<L.Marker>(null)

  const pinIcon = React.useMemo(() => createPickerPinIcon(), [])
  const position: [number, number] = [latitude, longitude]

  const markerEvents = React.useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current
        if (marker) {
          const latLng = marker.getLatLng()
          onChange(Number(latLng.lat.toFixed(6)), Number(latLng.lng.toFixed(6)))
        }
      },
    }),
    [onChange],
  )

  const handleUseLocation = () => {
    if (!navigator.geolocation) return
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false)
        onChange(
          Number(pos.coords.latitude.toFixed(6)),
          Number(pos.coords.longitude.toFixed(6)),
        )
      },
      () => {
        setIsLocating(false)
      },
      { timeout: 10000, enableHighAccuracy: true },
    )
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Navigation className="size-3.5 text-primary" />
          <span>
            {dict?.post?.mapPinTip ?? "Drag marker or tap map to drop your pin"}
          </span>
          <span className="font-mono font-medium text-foreground">
            ({latitude.toFixed(4)}, {longitude.toFixed(4)})
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleUseLocation}
          disabled={isLocating}
          className="h-8 gap-1.5 text-xs rounded-lg"
        >
          <LocateFixed className={cn("size-3.5", isLocating && "animate-spin text-primary")} />
          {isLocating
            ? (dict?.post?.locating ?? "Locating...")
            : (dict?.post?.useGps ?? "Use My Current Location")}
        </Button>
      </div>

      <div className="relative h-64 sm:h-80 w-full overflow-hidden rounded-xl border border-border">
        <SafeMapContainer
          center={position}
          zoom={14}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapViewController center={position} />
          <MapClickHandler
            onMapClick={(lat, lng) =>
              onChange(Number(lat.toFixed(6)), Number(lng.toFixed(6)))
            }
          />
          <Marker
            ref={markerRef}
            position={position}
            icon={pinIcon}
            draggable
            eventHandlers={markerEvents}
          />
        </SafeMapContainer>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-xs text-muted-foreground mr-1 flex items-center gap-1">
          <Sparkles className="size-3 text-primary" />
          {dict?.post?.quickAreas ?? "Quick Jump"}:
        </span>
        {DHAKA_PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => onChange(preset.lat, preset.lng, preset.name)}
            className="h-7 px-2.5 rounded-md text-xs font-medium border border-border bg-card text-foreground hover:bg-muted hover:border-primary/50 transition-colors"
          >
            {preset.name}
          </button>
        ))}
      </div>
    </div>
  )
}
