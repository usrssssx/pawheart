import type { Dog, Shelter, Media } from "@prisma/client";

export type DogWithShelter = Dog & {
  shelter: Shelter;
  media: Media[];
  distanceKm?: number | null;
};
