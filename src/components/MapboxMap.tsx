import React, { useEffect, useRef } from 'react';

export const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || '';

interface MapboxMapProps {
  center?: [number, number]; // [lng, lat]
  zoom?: number;
  markers?: { lng: number; lat: number; label?: string; color?: string }[];
  className?: string;
}

declare global {
  interface Window {
    mapboxgl?: {
      accessToken: string;
      Map: new (opts: Record<string, unknown>) => {
        remove: () => void;
        addControl: (ctrl: unknown, pos?: string) => void;
      };
      NavigationControl: new () => unknown;
      Marker: new (opts?: { color?: string }) => {
        setLngLat: (coords: [number, number]) => {
          setPopup: (popup: unknown) => { addTo: (map: unknown) => void };
          addTo: (map: unknown) => void;
        };
      };
      Popup: new (opts?: { offset?: number }) => {
        setText: (text: string) => unknown;
      };
    };
  }
}

export const MapboxMap: React.FC<MapboxMapProps> = ({
  center = [78.4867, 17.385], // Hyderabad default
  zoom = 12,
  markers = [],
  className = 'w-full h-64 rounded-2xl overflow-hidden border border-slate-200',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mb = window.mapboxgl;
    if (!mb || !containerRef.current) return;

    mb.accessToken = MAPBOX_TOKEN;
    const map = new mb.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center,
      zoom,
    });
    map.addControl(new mb.NavigationControl(), 'top-right');

    markers.forEach((m) => {
      const marker = new mb.Marker({ color: m.color || '#6d28d9' }).setLngLat([m.lng, m.lat]);
      if (m.label) {
        marker.setPopup(new mb.Popup({ offset: 25 }).setText(m.label)).addTo(map);
      } else {
        marker.addTo(map);
      }
    });

    return () => {
      map.remove();
    };
  }, [center[0], center[1], zoom, JSON.stringify(markers)]);

  return <div ref={containerRef} className={className} />;
};
