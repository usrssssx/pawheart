"use client";

import type { DogWithShelter } from "@/lib/types";

function buildStaticMapUrl({
  apiKey,
  markers,
  center
}: {
  apiKey: string;
  markers: string[];
  center: string;
}) {
  const markerParam = markers.length
    ? `&markers=color:0x3C6E5D|${markers.join("|")}`
    : "";
  return `https://maps.googleapis.com/maps/api/staticmap?key=${apiKey}&center=${encodeURIComponent(center)}&zoom=11&size=640x380&maptype=roadmap${markerParam}`;
}

export default function MapPanel({
  dogs,
  coords
}: {
  dogs: DogWithShelter[];
  coords: { lat: number; lng: number } | null;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

  const markers = dogs
    .map((dog) => `${dog.shelter.lat},${dog.shelter.lng}`)
    .slice(0, 10);

  const center = coords
    ? `${coords.lat},${coords.lng}`
    : dogs[0]
    ? `${dogs[0].shelter.lat},${dogs[0].shelter.lng}`
    : "55.751244,37.618423";

  if (!apiKey) {
    return (
      <div className="card p-6">
        <h3 className="font-display text-xl">Карта приютов</h3>
        <p className="text-sm text-ink/70 mt-2">
          Добавьте ключ Google Maps в `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, чтобы увидеть карту.
        </p>
      </div>
    );
  }

  const mapUrl = buildStaticMapUrl({ apiKey, markers, center });

  return (
    <div className="card overflow-hidden">
      <div className="p-4">
        <h3 className="font-display text-xl">Карта приютов</h3>
        <p className="text-xs text-ink/60">Google Maps • отметки приютов</p>
      </div>
      <img src={mapUrl} alt="Карта приютов" className="w-full h-[320px] object-cover" />
    </div>
  );
}
