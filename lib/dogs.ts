import { prisma } from "@/lib/db";
import { haversineKm } from "@/lib/utils";

export type DogFilter = {
  ageMin?: number;
  ageMax?: number;
  size?: string;
  temperament?: string;
  query?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
};

export async function getFilteredDogs(filters: DogFilter) {
  const where: any = { status: "AVAILABLE" };

  if (filters.size) where.size = filters.size;
  if (filters.temperament) where.temperament = filters.temperament;
  if (filters.ageMin != null || filters.ageMax != null) {
    where.ageMonths = {};
    if (filters.ageMin != null) where.ageMonths.gte = filters.ageMin;
    if (filters.ageMax != null) where.ageMonths.lte = filters.ageMax;
  }

  if (filters.query) {
    where.OR = [
      { name: { contains: filters.query, mode: "insensitive" } },
      { story: { contains: filters.query, mode: "insensitive" } },
      { shelter: { name: { contains: filters.query, mode: "insensitive" } } }
    ];
  }

  const dogs = await prisma.dog.findMany({
    where,
    include: { shelter: true, media: true }
  });

  if (filters.lat != null && filters.lng != null) {
    const withDistance = dogs
      .map((dog) => {
        const distanceKm = haversineKm(
          filters.lat as number,
          filters.lng as number,
          dog.shelter.lat,
          dog.shelter.lng
        );
        return { ...dog, distanceKm };
      })
      .filter((dog) =>
        filters.radiusKm != null ? dog.distanceKm <= (filters.radiusKm as number) : true
      )
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));

    return withDistance;
  }

  return dogs;
}
