import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-white/60">
      <div className="container-px mx-auto py-10 grid gap-8 md:grid-cols-3">
        <div>
          <p className="font-display text-xl">PawHeart</p>
          <p className="text-sm text-ink/70 mt-3">
            Прозрачная помощь бездомным собакам: персональные истории, регулярные отчёты, ответственное усыновление.
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-ink/60">Навигация</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/dogs" className="hover:text-leaf">Каталог</Link></li>
            <li><Link href="/#mission" className="hover:text-leaf">Миссия</Link></li>
            <li><Link href="/#reports" className="hover:text-leaf">Отчёты</Link></li>
            <li><Link href="/account" className="hover:text-leaf">Личный кабинет</Link></li>
          </ul>
        </div>
        <div id="contact">
          <p className="text-xs uppercase tracking-[0.2em] text-ink/60">Контакты</p>
          <p className="mt-3 text-sm">help@pawheart.ru</p>
          <p className="text-sm">+7 (800) 100‑22‑33</p>
          <p className="text-sm">Москва, ул. Тёплых Лап, 12</p>
        </div>
      </div>
      <div className="border-t border-ink/10 py-4 text-center text-xs text-ink/50">
        PawHeart © 2026. Помощь, которой доверяют.
      </div>
    </footer>
  );
}
