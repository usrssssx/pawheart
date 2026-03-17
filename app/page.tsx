import Link from "next/link";
import { prisma } from "@/lib/db";
import DogCard from "@/components/DogCard";

export default async function HomePage() {
  const [dogCount, shelterCount, donationCount, featured] = await Promise.all([
    prisma.dog.count({ where: { status: "AVAILABLE" } }),
    prisma.shelter.count(),
    prisma.donation.count(),
    prisma.dog.findMany({
      where: { status: "AVAILABLE" },
      include: { shelter: true, media: true },
      take: 3,
      orderBy: { createdAt: "desc" }
    })
  ]);

  return (
    <div className="space-y-20">
      <section className="container-px mx-auto pt-16 pb-10 grid lg:grid-cols-[1.1fr,0.9fr] gap-10 items-center">
        <div className="space-y-6">
          <span className="badge">Персональная благотворительность</span>
          <h1 className="font-display text-4xl md:text-5xl leading-tight">
            Помощь, которая находит дом.
          </h1>
          <p className="text-lg text-ink/70">
            PawHeart соединяет людей, готовых помогать, и собак, которым нужен дом. Донаты привязаны к конкретным питомцам, отчёты прозрачны, а путь к усыновлению — проще.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/dogs" className="button button-primary">Выбрать собаку</Link>
            <Link href="#mission" className="button button-ghost">Как это работает</Link>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="card p-4 text-center">
              <p className="text-2xl font-display">{dogCount}</p>
              <p className="text-xs text-ink/60">собак в каталоге</p>
            </div>
            <div className="card p-4 text-center">
              <p className="text-2xl font-display">{shelterCount}</p>
              <p className="text-xs text-ink/60">партнёрских приютов</p>
            </div>
            <div className="card p-4 text-center">
              <p className="text-2xl font-display">{donationCount}</p>
              <p className="text-xs text-ink/60">донатов за всё время</p>
            </div>
          </div>
        </div>
        <div className="card p-8 space-y-6">
          <h2 className="section-title">Почему это важно</h2>
          <ul className="space-y-4 text-sm text-ink/70">
            <li>Каждый донат закреплён за конкретной собакой и отражается в отчётах.</li>
            <li>Регулярные обновления от приютов: история, здоровье и прогресс.</li>
            <li>Помогающие получают приоритет на усыновление подопечных.</li>
          </ul>
          <div className="flex gap-3">
            <Link href="/auth/register" className="button button-primary">Стать опекуном</Link>
            <Link href="/account" className="button button-ghost">Личный кабинет</Link>
          </div>
        </div>
      </section>

      <section id="mission" className="container-px mx-auto grid lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <p className="label">Шаг 1</p>
          <h3 className="font-display text-2xl mt-2">Выберите собаку</h3>
          <p className="text-sm text-ink/70 mt-3">Фильтруйте по возрасту, размеру, характеру и локации.</p>
        </div>
        <div className="card p-6">
          <p className="label">Шаг 2</p>
          <h3 className="font-display text-2xl mt-2">Поддержите</h3>
          <p className="text-sm text-ink/70 mt-3">Единовременные или регулярные донаты с прозрачной историей.</p>
        </div>
        <div className="card p-6">
          <p className="label">Шаг 3</p>
          <h3 className="font-display text-2xl mt-2">Получайте отчёты</h3>
          <p className="text-sm text-ink/70 mt-3">Статусы заявок и финансы приходят в кабинет и на email.</p>
        </div>
      </section>

      <section className="container-px mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title">Собаки, которые ждут встречи</h2>
          <Link href="/dogs" className="button button-ghost">Смотреть все</Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((dog) => (
            <DogCard key={dog.id} dog={dog} />
          ))}
        </div>
      </section>

      <section id="reports" className="container-px mx-auto pb-16">
        <div className="card p-8 grid lg:grid-cols-[1fr,1fr] gap-8 items-center">
          <div className="space-y-4">
            <h2 className="section-title">Отчётность, которой можно доверять</h2>
            <p className="text-sm text-ink/70">
              Все транзакции фиксируются, доступны в личном кабинете и выгружаются в PDF/CSV. Приюты публикуют расходы, а пользователи видят, куда ушла помощь.
            </p>
            <div className="flex gap-3">
              <Link href="/account" className="button button-primary">Смотреть отчёт</Link>
              <Link href="/dogs" className="button button-ghost">Выбрать подопечного</Link>
            </div>
          </div>
          <div className="space-y-4">
            <div className="card p-5">
              <p className="text-xs text-ink/60">Пример отчёта</p>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>Вакцинация и чипирование</span>
                  <span className="font-semibold">2 400 ₽</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Корм на месяц</span>
                  <span className="font-semibold">1 800 ₽</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Занятия с кинологом</span>
                  <span className="font-semibold">1 200 ₽</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-ink/60">Обновляется еженедельно, доступно каждому опекуну.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
