"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });

    if (res.ok) {
      router.push("/account");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error ?? "Ошибка регистрации");
    }
  };

  return (
    <div className="container-px mx-auto py-16 max-w-xl">
      <div className="card p-8 space-y-6">
        <h1 className="font-display text-3xl">Регистрация</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Имя</label>
            <input className="input mt-2" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input mt-2" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label">Пароль</label>
            <input
              className="input mt-2"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error ? <p className="text-xs text-ember">{error}</p> : null}
          <button className="button button-primary w-full" type="submit">Создать аккаунт</button>
        </form>
      </div>
    </div>
  );
}
