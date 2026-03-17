"use client";

import Image from "next/image";
import { useState } from "react";
import ShareButtons from "@/components/ShareButtons";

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

export default function DogDetailClient({ dog }: { dog: any }) {
  const [amount, setAmount] = useState("1500");
  const [recurring, setRecurring] = useState(false);
  const [interval, setInterval] = useState("MONTHLY");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDonate = async () => {
    setStatus(null);
    setError(null);
    const res = await fetch(`/api/dogs/${dog.id}/donate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Number(amount),
        recurring,
        interval: recurring ? interval : null
      })
    });

    if (res.ok) {
      setStatus("Спасибо! Донат принят.");
    } else {
      const data = await res.json();
      setError(data.error ?? "Ошибка оплаты");
    }
  };

  const handleApply = async () => {
    setStatus(null);
    setError(null);
    const res = await fetch(`/api/dogs/${dog.id}/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });

    if (res.ok) {
      setStatus("Заявка отправлена. Мы свяжемся с вами.");
      setMessage("");
    } else {
      const data = await res.json();
      setError(data.error ?? "Ошибка отправки заявки");
    }
  };

  return (
    <div className="grid lg:grid-cols-[1.1fr,0.9fr] gap-10">
      <div className="space-y-6">
        <div className="card overflow-hidden">
          <div className="relative h-[360px]">
            <Image
              src={dog.mainImageUrl || "/placeholder.svg"}
              alt={`Собака ${dog.name}`}
              fill
              sizes="(max-width: 768px) 100vw, 60vw"
              className="object-cover"
            />
          </div>
          <div className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-display text-3xl">{dog.name}</h1>
              <span className="badge">{dog.status === "AVAILABLE" ? "Доступна" : "Недоступна"}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="badge">{dog.ageMonths} мес.</span>
              <span className="badge">{sizeLabel[dog.size]}</span>
              <span className="badge">{temperamentLabel[dog.temperament]}</span>
              <span className="badge">Пол: {dog.gender}</span>
            </div>
            <p className="text-sm text-ink/70">{dog.story}</p>
            <div className="card p-4 bg-sand/60">
              <p className="label">Медицинская карта</p>
              <p className="text-sm text-ink/70 mt-2">{dog.medical}</p>
            </div>
          </div>
        </div>

        {dog.media?.length ? (
          <div className="card p-6">
            <h2 className="font-display text-2xl">Фото и видео</h2>
            <div className="grid grid-cols-2 gap-3 mt-4">
              {dog.media.slice(0, 4).map((item: any) => (
                <div key={item.id} className="relative h-32 rounded-xl overflow-hidden">
                  {item.type === "VIDEO" ? (
                    <video className="w-full h-full object-cover" src={item.url} controls />
                  ) : (
                    <Image
                      src={item.previewUrl}
                      alt="Медиа собаки"
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="card p-6">
          <h2 className="font-display text-2xl">Приют</h2>
          <p className="text-sm text-ink/70 mt-2">{dog.shelter.name}</p>
          <p className="text-sm text-ink/60">{dog.shelter.address}, {dog.shelter.city}</p>
          <p className="text-sm text-ink/60">{dog.shelter.phone}</p>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-2xl">Поделиться</h2>
          <ShareButtons title={`Помогите собаке ${dog.name}`} />
        </div>
      </div>

      <div className="space-y-6">
        <div className="card p-6 space-y-4">
          <h2 className="font-display text-2xl">Поддержать {dog.name}</h2>
          <div>
            <label className="label">Сумма доната</label>
            <input
              className="input mt-2"
              type="number"
              min={100}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4"
              checked={recurring}
              onChange={(event) => setRecurring(event.target.checked)}
            />
            Регулярный донат
          </label>
          {recurring ? (
            <select
              className="input"
              value={interval}
              onChange={(event) => setInterval(event.target.value)}
            >
              <option value="WEEKLY">Каждую неделю</option>
              <option value="MONTHLY">Каждый месяц</option>
            </select>
          ) : null}
          <button className="button button-primary w-full" onClick={handleDonate}>
            Пожертвовать
          </button>
          <p className="text-xs text-ink/60">Оплата через YooKassa (демо-режим).</p>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-display text-2xl">Заявка на усыновление</h2>
          <textarea
            className="input h-32"
            placeholder="Расскажите о вашем опыте и условиях"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <button className="button button-ghost w-full" onClick={handleApply}>
            Отправить заявку
          </button>
          <p className="text-xs text-ink/60">Ответ приходит на email в течение 10 секунд.</p>
        </div>

        {(status || error) && (
          <div className={`card p-4 text-sm ${error ? "text-ember" : "text-leaf"}`}>
            {error ?? status}
          </div>
        )}
      </div>
    </div>
  );
}
