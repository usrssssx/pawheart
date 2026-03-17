import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createPayment } from "@/lib/payments";
import { queueEmail } from "@/lib/email";
import { templates } from "@/lib/templates";
import { requireUser } from "@/lib/auth";

function nextCharge(interval: "WEEKLY" | "MONTHLY") {
  const next = new Date();
  if (interval === "WEEKLY") next.setDate(next.getDate() + 7);
  else next.setMonth(next.getMonth() + 1);
  return next;
}

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const { amount, recurring, interval } = body ?? {};

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount < 100) {
      return NextResponse.json({ error: "Минимальная сумма 100 ₽" }, { status: 400 });
    }

    const dog = await prisma.dog.findUnique({ where: { id: params.id } });
    if (!dog) {
      return NextResponse.json({ error: "Собака не найдена" }, { status: 404 });
    }

    if (recurring && interval !== "WEEKLY" && interval !== "MONTHLY") {
      return NextResponse.json({ error: "Неверный интервал" }, { status: 400 });
    }

    const donation = await prisma.donation.create({
      data: {
        userId: user.id,
        dogId: dog.id,
        amount: numericAmount,
        currency: "RUB",
        isRecurring: Boolean(recurring),
        interval: recurring ? interval : null,
        nextChargeAt: recurring && interval ? nextCharge(interval) : null
      }
    });

    const payment = await createPayment({
      amount: numericAmount,
      currency: "RUB",
      description: `Донат для ${dog.name}`
    });

    await prisma.transaction.create({
      data: {
        donationId: donation.id,
        amount: numericAmount,
        currency: "RUB",
        status: payment.status,
        provider: payment.provider,
        providerRef: payment.id
      }
    });

    const template = templates.donationReceived(dog.name, numericAmount);
    await queueEmail({
      to: user.email,
      subject: template.subject,
      body: template.body,
      userId: user.id,
      delayMs: 1000
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    if ((error as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Нужно войти" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка оплаты" }, { status: 500 });
  }
}
