import React, { useEffect, useRef } from 'react';
import { calculateBearing } from './RiderAvatarSvg';

export const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || '';

interface MapboxMapProps {
  center?: [number, number]; // [lng, lat]
  zoom?: number;
  markers?: { lng: number; lat: number; label?: string; color?: string }[];
  riderPosition?: { lat: number; lng: number; heading?: number };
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
      Marker: new (opts?: { color?: string; element?: HTMLElement; anchor?: string }) => {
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
  riderPosition,
  className = 'w-full h-64 rounded-2xl overflow-hidden border border-slate-200',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const riderMarkerRef = useRef<{ setLngLat: (c: [number, number]) => void } | null>(null);
  const riderElRef = useRef<HTMLDivElement | null>(null);
  const prevRiderRef = useRef<{ lat: number; lng: number; heading: number } | null>(null);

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

    if (riderPosition) {
      const el = document.createElement('div');
      el.style.width = '48px';
      el.style.height = '48px';
      el.style.display = 'flex';
      el.style.alignItems = 'center';
      el.style.justifyContent = 'center';
      el.style.transition = 'transform 0.35s linear';
      el.style.filter = 'drop-shadow(0 4px 6px rgba(15, 23, 42, 0.35))';
      el.innerHTML = `<svg width="48" height="48" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="32" cy="8" rx="10" ry="7" fill="#FEF08A" fill-opacity="0.45"/><rect x="29" y="5" width="6" height="11" rx="3" fill="#0F172A"/><rect x="27" y="12" width="2" height="6" rx="1" fill="#94A3B8"/><rect x="35" y="12" width="2" height="6" rx="1" fill="#94A3B8"/><ellipse cx="19" cy="17" rx="3" ry="1.8" fill="#334155" stroke="#CBD5E1" stroke-width="0.8"/><ellipse cx="45" cy="17" rx="3" ry="1.8" fill="#334155" stroke="#CBD5E1" stroke-width="0.8"/><path d="M20 19 Q32 16 44 19" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/><rect x="18" y="17.5" width="5" height="3" rx="1.5" fill="#0F172A"/><rect x="41" y="17.5" width="5" height="3" rx="1.5" fill="#0F172A"/><path d="M26 16 C26 12, 38 12, 38 16 L37 22 L27 22 Z" fill="#6D28D9"/><ellipse cx="32" cy="13.5" rx="3.2" ry="1.8" fill="#FEF9C3"/><rect x="24" y="21" width="16" height="28" rx="7" fill="#4C1D95"/><path d="M22 28 C22 22, 42 22, 42 28 L40 35 L24 35 Z" fill="#1E293B"/><circle cx="32" cy="28" r="6.5" fill="#F8FAFC" stroke="#334155" stroke-width="1.2"/><path d="M27 25.5 C29 23, 35 23, 37 25.5" stroke="#0F172A" stroke-width="2.4" stroke-linecap="round"/><rect x="22" y="36" width="20" height="16" rx="3.5" fill="#F97316" stroke="#FFFFFF" stroke-width="1.6"/><circle cx="32" cy="44" r="4" fill="#FFFFFF" fill-opacity="0.9"/><path d="M30.5 44 L32 41.5 L33.5 44 L32 46.5 Z" fill="#EA580C"/><rect x="29" y="52" width="6" height="6" rx="2.5" fill="#0F172A"/><rect x="28" y="51.5" width="8" height="2.2" rx="1" fill="#EF4444"/></svg>`;
      el.style.transform = `rotate(${riderPosition.heading || 0}deg)`;
      const rMarker = new mb.Marker({ element: el, anchor: 'center' });
      rMarker.setLngLat([riderPosition.lng, riderPosition.lat]).addTo(map);
      riderMarkerRef.current = rMarker;
      riderElRef.current = el;
      prevRiderRef.current = {
        lat: riderPosition.lat,
        lng: riderPosition.lng,
        heading: riderPosition.heading || 0,
      };
    }

    return () => {
      map.remove();
    };
  }, [center[0], center[1], zoom, JSON.stringify(markers)]);

  useEffect(() => {
    if (!riderPosition || !riderMarkerRef.current || !riderElRef.current) return;
    const prev = prevRiderRef.current || {
      lat: riderPosition.lat,
      lng: riderPosition.lng,
      heading: riderPosition.heading || 0,
    };
    const nextHeading =
      riderPosition.heading !== undefined
        ? riderPosition.heading
        : prev.lat !== riderPosition.lat || prev.lng !== riderPosition.lng
        ? calculateBearing(prev.lat, prev.lng, riderPosition.lat, riderPosition.lng)
        : prev.heading;

    riderElRef.current.style.transform = `rotate(${nextHeading}deg)`;

    const duration = 600;
    const start = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const lat = prev.lat + (riderPosition.lat - prev.lat) * t;
      const lng = prev.lng + (riderPosition.lng - prev.lng) * t;
      riderMarkerRef.current?.setLngLat([lng, lat]);
      if (t < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        prevRiderRef.current = { lat: riderPosition.lat, lng: riderPosition.lng, heading: nextHeading };
      }
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [riderPosition?.lat, riderPosition?.lng, riderPosition?.heading]);

  return <div ref={containerRef} className={className} />;
};
