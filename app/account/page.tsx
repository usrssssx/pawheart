import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="container-px mx-auto py-16 max-w-3xl">
        <div className="card p-8 space-y-4">
          <h1 className="font-display text-3xl">Войдите, чтобы увидеть кабинет</h1>
          <p className="text-sm text-ink/70">История донатов, заявки и отчёты доступны после входа.</p>
          <div className="flex gap-3">
            <Link href="/auth/login" className="button button-primary">Войти</Link>
            <Link href="/auth/register" className="button button-ghost">Регистрация</Link>
          </div>
        </div>
      </div>
    );
  }

  const [donations, applications, notifications] = await Promise.all([
    prisma.donation.findMany({
      where: { userId: user.id },
      include: { dog: true, transactions: { orderBy: { createdAt: "desc" } } }
    }),
    prisma.adoptionApplication.findMany({
      where: { userId: user.id },
      include: { dog: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 6
    })
  ]);

  return (
    <div className="container-px mx-auto py-10 space-y-8">
      <div>
        <h1 className="section-title">Личный кабинет</h1>
        <p className="text-sm text-ink/70 mt-2">Здравствуйте, {user.name}. Спасибо за вашу помощь.</p>
      </div>

      <div className="grid lg:grid-cols-[1.2fr,0.8fr] gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl">Донаты</h2>
            <div className="flex gap-2">
              <a href="/api/reports/transactions?format=csv" className="button button-ghost">CSV</a>
              <a href="/api/reports/transactions?format=pdf" className="button button-primary">PDF</a>
            </div>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Собака</th>
                <th>Сумма</th>
                <th>Статус</th>
                <th>След. платёж</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((donation) => (
                <tr key={donation.id}>
                  <td>{donation.dog.name}</td>
                  <td>{formatCurrency(donation.amount)}</td>
                  <td>{donation.status}</td>
                  <td>{donation.nextChargeAt ? formatDate(donation.nextChargeAt) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="font-display text-2xl">Заявки</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {applications.length === 0 ? (
                <li className="text-ink/60">Заявок пока нет.</li>
              ) : (
                applications.map((app) => (
                  <li key={app.id} className="flex items-center justify-between">
                    <span>{app.dog.name}</span>
                    <span className="text-xs text-ink/60">{app.status}</span>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-2xl">Уведомления</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {notifications.length === 0 ? (
                <li className="text-ink/60">Писем пока нет.</li>
              ) : (
                notifications.map((notification) => (
                  <li key={notification.id}>
                    <p className="text-ink/80">{notification.subject}</p>
                    <p className="text-xs text-ink/50">{formatDate(notification.createdAt)}</p>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
