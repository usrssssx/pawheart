import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function NavBar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-sand/70 border-b border-ink/10">
      <div className="container-px mx-auto flex items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-ink text-sand flex items-center justify-center font-display text-lg">P</div>
          <div>
            <p className="font-display text-lg">PawHeart</p>
            <p className="text-xs text-ink/60">личная помощь собакам</p>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/dogs" className="hover:text-leaf">Каталог</Link>
          <Link href="/#mission" className="hover:text-leaf">Миссия</Link>
          <Link href="/#reports" className="hover:text-leaf">Отчётность</Link>
          <Link href="/#contact" className="hover:text-leaf">Контакты</Link>
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link href="/account" className="button button-ghost">Кабинет</Link>
              {user.role === "STAFF" ? (
                <Link href="/admin" className="button button-primary">Админ</Link>
              ) : null}
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/auth/login" className="button button-ghost">Войти</Link>
              <Link href="/auth/register" className="button button-primary">Регистрация</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
