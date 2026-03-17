"use client";

import { useMemo, useState } from "react";
import type { DogWithShelter } from "@/lib/types";
import DogCard from "@/components/DogCard";
import MapPanel from "@/components/MapPanel";

const sizes = [
  { value: "", label: "Любой размер" },
  { value: "SMALL", label: "Маленький" },
  { value: "MEDIUM", label: "Средний" },
  { value: "LARGE", label: "Большой" }
];

const temperaments = [
  { value: "", label: "Любой характер" },
  { value: "CALM", label: "Спокойный" },
  { value: "PLAYFUL", label: "Игривый" },
  { value: "SHY", label: "Застенчивый" },
  { value: "ACTIVE", label: "Активный" }
];

const ages = [
  { value: "", label: "Любой возраст" },
  { value: "0-12", label: "До 1 года" },
  { value: "13-36", label: "1-3 года" },
  { value: "37-120", label: "Старше 3 лет" }
];

const radiuses = [
  { value: "", label: "Без радиуса" },
  { value: "10", label: "10 км" },
  { value: "25", label: "25 км" },
  { value: "50", label: "50 км" }
];

export default function DogExplorer({ initialDogs }: { initialDogs: DogWithShelter[] }) {
  const [dogs, setDogs] = useState<DogWithShelter[]>(initialDogs);
  const [query, setQuery] = useState("");
  const [size, setSize] = useState("");
  const [temperament, setTemperament] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [radius, setRadius] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ageMinMax = useMemo(() => {
    if (!ageRange) return { ageMin: null, ageMax: null };
    const [min, max] = ageRange.split("-").map(Number);
    return { ageMin: min, ageMax: max };
  }, [ageRange]);

  const applyFilters = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        query: query || undefined,
        size: size || undefined,
        temperament: temperament || undefined,
        ageMin: ageMinMax.ageMin ?? undefined,
        ageMax: ageMinMax.ageMax ?? undefined,
        radiusKm: radius && coords ? Number(radius) : undefined,
        lat: coords?.lat,
        lng: coords?.lng
      };

      const res = await fetch("/api/dogs/filter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Ошибка фильтрации");
      const data = await res.json();
      setDogs(data.dogs ?? []);
    } catch (err) {
      setError("Не удалось применить фильтры. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError("Браузер не поддерживает геолокацию");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      () => {
        setError("Не удалось определить местоположение");
      }
    );
  };

  return (
    <div className="grid lg:grid-cols-[1fr,0.9fr] gap-8">
      <div className="space-y-6">
        <div className="card p-6 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Поиск</label>
              <input
                className="input mt-2"
                placeholder="Кличка, приют, история"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div>
              <label className="label">Возраст</label>
              <select
                className="input mt-2"
                value={ageRange}
                onChange={(event) => setAgeRange(event.target.value)}
              >
                {ages.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Размер</label>
              <select
                className="input mt-2"
                value={size}
                onChange={(event) => setSize(event.target.value)}
              >
                {sizes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Характер</label>
              <select
                className="input mt-2"
                value={temperament}
                onChange={(event) => setTemperament(event.target.value)}
              >
                {temperaments.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid md:grid-cols-[1fr,1fr,auto] gap-4 items-end">
            <div>
              <label className="label">Радиус поиска</label>
              <select
                className="input mt-2"
                value={radius}
                onChange={(event) => setRadius(event.target.value)}
              >
                {radiuses.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Локация</label>
              <button className="button button-ghost mt-2 w-full" onClick={detectLocation}>
                Определить местоположение
              </button>
            </div>
            <button className="button button-primary h-12" onClick={applyFilters} disabled={loading}>
              {loading ? "Загрузка..." : "Применить"}
            </button>
          </div>
          {coords ? (
            <p className="text-xs text-ink/60">Локация: {coords.lat.toFixed(3)}, {coords.lng.toFixed(3)}</p>
          ) : null}
          {error ? <p className="text-xs text-ember">{error}</p> : null}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {dogs.length === 0 ? (
            <div className="card p-6 text-sm text-ink/70">По этим фильтрам пока нет собак.</div>
          ) : (
            dogs.map((dog) => <DogCard key={dog.id} dog={dog} />)
          )}
        </div>
      </div>

      <div className="space-y-6">
        <MapPanel dogs={dogs} coords={coords} />
        <div className="card p-6">
          <h3 className="font-display text-xl">Поблизости</h3>
          <p className="text-sm text-ink/70 mt-2">
            Подключение к Google Maps показывает расстояние до приютов с точностью до 1 км.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink/70">
            {dogs.slice(0, 4).map((dog) => (
              <li key={dog.id} className="flex items-center justify-between">
                <span>{dog.shelter.name}</span>
                <span className="text-xs text-ink/50">
                  {dog.distanceKm != null ? `${dog.distanceKm.toFixed(1)} км` : "—"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
