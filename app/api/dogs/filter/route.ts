import { NextResponse } from "next/server";
import { getFilteredDogs } from "@/lib/dogs";

export async function POST(request: Request) {
  const body = await request.json();
  const { ageMin, ageMax, size, temperament, query, lat, lng, radiusKm } = body ?? {};

  const dogs = await getFilteredDogs({
    ageMin: ageMin != null ? Number(ageMin) : undefined,
    ageMax: ageMax != null ? Number(ageMax) : undefined,
    size: size || undefined,
    temperament: temperament || undefined,
    query: query || undefined,
    lat: lat != null ? Number(lat) : undefined,
    lng: lng != null ? Number(lng) : undefined,
    radiusKm: radiusKm != null ? Number(radiusKm) : undefined
  });

  return NextResponse.json({ dogs });
}
