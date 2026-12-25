"use client";

// This file is intentionally NOT imported at the top level of MapView.tsx.
// It is loaded dynamically via React.lazy to prevent Leaflet (which accesses
// window at import time) from crashing server-side rendering.

import * as React from "react";
import * as L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import type { MapViewProps } from "./MapView";

const DEFAULT_TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const DEFAULT_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Inline, so it follows the theme and needs no image files or CDN.
const PIN = `<svg viewBox="0 0 24 36" width="28" height="42" aria-hidden="true">
  <path d="M12 0a12 12 0 0 0-12 12c0 8 12 24 12 24s12-16 12-24a12 12 0 0 0-12-12z" fill="hsl(var(--primary))" stroke="hsl(var(--primary-foreground))"/>
  <circle cx="12" cy="12" r="4.5" fill="hsl(var(--primary-foreground))"/>
</svg>`;

function getMarkerIcon(iconUrl?: string) {
  if (!iconUrl) {
    return L.divIcon({
      html: PIN,
      className: "",
      iconSize: [28, 42],
      iconAnchor: [14, 42],
      popupAnchor: [0, -38],
    });
  }
  return L.icon({ iconUrl, iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34] });
}

export function MapViewInner({
  center = [0, 0],
  zoom = 13,
  markers = [],
  height = 400,
  className,
  onMarkerClick,
  tileUrl = DEFAULT_TILE_URL,
  attribution = DEFAULT_ATTRIBUTION,
}: MapViewProps) {
  const messages = useMessages();
  const markerIcons = React.useMemo(
    () =>
      markers.reduce<Record<string, ReturnType<typeof getMarkerIcon>>>((acc, marker) => {
        acc[marker.id] = getMarkerIcon(marker.icon);
        return acc;
      }, {}),
    [markers]
  );

  return (
    <div
      className={cn("border-border overflow-hidden rounded-lg border", className)}
      style={{ height }}
    >
      <MapContainer center={center} zoom={zoom} className="h-full w-full">
        <TileLayer attribution={attribution} url={tileUrl} />
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            position={[marker.lat, marker.lng]}
            icon={markerIcons[marker.id]}
            title={marker.title ?? messages.marker}
            alt={marker.title ?? messages.marker}
            eventHandlers={onMarkerClick ? { click: () => onMarkerClick(marker) } : undefined}
          >
            {(marker.title || marker.description) && (
              <Popup>
                <div className="space-y-1">
                  {marker.title && <p className="text-foreground font-medium">{marker.title}</p>}
                  {marker.description && (
                    <p className="text-muted-foreground text-sm">{marker.description}</p>
                  )}
                </div>
              </Popup>
            )}
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default MapViewInner;
