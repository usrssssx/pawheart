import Image from "next/image";
import Link from "next/link";
import type { DogWithShelter } from "@/lib/types";

const sizeLabel: Record<string, string> = {
  SMALL: "Маленький",
  MEDIUM: "Средний",
  LARGE: "Большой"
};

const temperamentLabel: Record<string, string> = {
  CALM: "Спокойный",
  PLAYFUL: "Игривый",
  SHY: "Застенчивый",
  ACTIVE: "Активный"
};

export default function DogCard({ dog }: { dog: DogWithShelter }) {
  const image = dog.mainImageUrl || dog.media[0]?.url || "/placeholder.svg";

  return (
    <Link href={`/dogs/${dog.id}`} className="card overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
      <div className="relative h-52">
        <Image
          src={image}
          alt={`Собака ${dog.name}`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
        />
      </div>
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl">{dog.name}</h3>
          {dog.distanceKm != null ? (
            <span className="text-xs text-ink/60">{dog.distanceKm.toFixed(1)} км</span>
          ) : null}
        </div>
        <p className="text-sm text-ink/70">{dog.story}</p>
        <div className="flex flex-wrap gap-2">
          <span className="badge">{dog.ageMonths} мес.</span>
          <span className="badge">{sizeLabel[dog.size]}</span>
          <span className="badge">{temperamentLabel[dog.temperament]}</span>
        </div>
        <div className="text-xs text-ink/50">{dog.shelter.name}</div>
      </div>
    </Link>
  );
}
