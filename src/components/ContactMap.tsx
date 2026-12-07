'use client';

import { useMemo, useState } from 'react';
import { LocateFixed, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';

type LocationState =
  | { kind: 'business' }
  | { kind: 'locating' }
  | { kind: 'visitor'; latitude: number; longitude: number }
  | { kind: 'error'; message: string };

export function ContactMap({ address }: { address: string }) {
  const [location, setLocation] = useState<LocationState>({ kind: 'business' });
  const query = location.kind === 'visitor' ? `${location.latitude},${location.longitude}` : address;
  const mapUrl = useMemo(
    () => `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`,
    [query],
  );

  function useMyLocation() {
    if (!navigator.geolocation) {
      setLocation({ kind: 'error', message: 'Location is not supported by this browser.' });
      return;
    }
    setLocation({ kind: 'locating' });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setLocation({ kind: 'visitor', latitude: coords.latitude, longitude: coords.longitude }),
      (error) => {
        const message = !window.isSecureContext
          ? 'Location needs a secure connection (HTTPS). It will work after the site is deployed, or at localhost on this computer.'
          : error.code === error.PERMISSION_DENIED
            ? 'Location permission was declined. You can allow it in your browser settings and try again.'
            : 'We could not determine your location. Please try again or use the business map.';
        setLocation({ kind: 'error', message });
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  }

  return (
    <section aria-labelledby="map-heading" className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-[.13em] text-primary"><MapPin className="size-4" /> Find us</p>
          <h2 id="map-heading" className="mt-1 text-xl font-extrabold tracking-tight">Visit KKB_Official</h2>
          <p className="mt-1 text-sm text-muted-foreground">{location.kind === 'visitor' ? 'Showing your current area on this device.' : address}</p>
        </div>
        <Button type="button" size="lg" onClick={useMyLocation} disabled={location.kind === 'locating'} className="rounded-full px-5">
          <LocateFixed className="size-4" />
          {location.kind === 'locating' ? 'Locating…' : 'Use my location'}
        </Button>
      </div>
      {location.kind === 'error' && <p role="status" className="mx-5 mb-4 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{location.message}</p>}
      <iframe
        title={location.kind === 'visitor' ? 'Your approximate location on Google Maps' : `Map for ${address}`}
        src={mapUrl}
        className="h-64 w-full border-0 sm:h-72"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </section>
  );
}
