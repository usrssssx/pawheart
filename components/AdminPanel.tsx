"use client";

import { useState } from "react";

type Shelter = {
  id: string;
  name: string;
};

type Dog = {
  id: string;
  name: string;
  status: string;
  shelterId?: string;
  shelter: { name: string };
};

export default function AdminPanel({
  initialDogs,
  shelters
}: {
  initialDogs: Dog[];
  shelters: Shelter[];
}) {
  const [dogs, setDogs] = useState<Dog[]>(initialDogs);
  const [form, setForm] = useState({
    name: "",
    ageMonths: "",
    size: "MEDIUM",
    temperament: "CALM",
    gender: "М",
    story: "",
    medical: "",
    shelterId: shelters[0]?.id ?? "",
    mainImageUrl: ""
  });
  const [error, setError] = useState<string | null>(null);

  const createDog = async () => {
    setError(null);
    const res = await fetch("/api/admin/dogs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Ошибка сохранения");
      return;
    }

    const data = await res.json();
    const shelter = shelters.find((item) => item.id === data.dog.shelterId);
    const enrichedDog = {
      ...data.dog,
      shelter: { name: shelter?.name ?? "Приют" }
    };
    setDogs([enrichedDog, ...dogs]);
    setForm({
      ...form,
      name: "",
      ageMonths: "",
      story: "",
      medical: "",
      mainImageUrl: ""
    });
  };

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/dogs", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status })
    });

    if (!res.ok) return;
    const data = await res.json();
    setDogs(dogs.map((dog) => (dog.id === id ? { ...dog, status: data.dog.status } : dog)));
  };

  const hideDog = async (id: string) => {
    const res = await fetch("/api/admin/dogs", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    });

    if (!res.ok) return;
    const data = await res.json();
    setDogs(dogs.map((dog) => (dog.id === id ? { ...dog, status: data.dog.status } : dog)));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="section-title">Админ-панель</h1>
        <p className="text-sm text-ink/70 mt-2">Управляйте профилями собак и статусами.</p>
      </div>

      <div className="card p-6 space-y-4">
        <h2 className="font-display text-2xl">Добавить собаку</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <input className="input" placeholder="Кличка" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Возраст (мес.)" value={form.ageMonths} onChange={(e) => setForm({ ...form, ageMonths: e.target.value })} />
          <select className="input" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}>
            <option value="SMALL">Маленький</option>
            <option value="MEDIUM">Средний</option>
            <option value="LARGE">Большой</option>
          </select>
          <select className="input" value={form.temperament} onChange={(e) => setForm({ ...form, temperament: e.target.value })}>
            <option value="CALM">Спокойный</option>
            <option value="PLAYFUL">Игривый</option>
            <option value="SHY">Застенчивый</option>
            <option value="ACTIVE">Активный</option>
          </select>
          <input className="input" placeholder="Пол" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} />
          <select className="input" value={form.shelterId} onChange={(e) => setForm({ ...form, shelterId: e.target.value })}>
            {shelters.map((shelter) => (
              <option key={shelter.id} value={shelter.id}>{shelter.name}</option>
            ))}
          </select>
          <input className="input md:col-span-2" placeholder="История" value={form.story} onChange={(e) => setForm({ ...form, story: e.target.value })} />
          <input className="input md:col-span-2" placeholder="Медкарта" value={form.medical} onChange={(e) => setForm({ ...form, medical: e.target.value })} />
          <input className="input md:col-span-2" placeholder="URL главного фото" value={form.mainImageUrl} onChange={(e) => setForm({ ...form, mainImageUrl: e.target.value })} />
        </div>
        {error ? <p className="text-xs text-ember">{error}</p> : null}
        <button className="button button-primary" onClick={createDog}>Сохранить</button>
      </div>

      <div className="card p-6">
        <h2 className="font-display text-2xl mb-4">Список собак</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Кличка</th>
              <th>Приют</th>
              <th>Статус</th>
              <th>Действие</th>
            </tr>
          </thead>
          <tbody>
            {dogs.map((dog) => (
              <tr key={dog.id}>
                <td>{dog.name}</td>
                <td>{dog.shelter.name}</td>
                <td>
                  <select
                    className="input"
                    value={dog.status}
                    onChange={(e) => updateStatus(dog.id, e.target.value)}
                  >
                    <option value="AVAILABLE">Доступна</option>
                    <option value="ADOPTED">Найдены хозяева</option>
                    <option value="HIDDEN">Скрыта</option>
                  </select>
                </td>
                <td>
                  <button className="button button-ghost" onClick={() => hideDog(dog.id)}>
                    Скрыть
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
