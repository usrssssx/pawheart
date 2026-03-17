import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { chargeRecurring } from "@/lib/payments";
import { sendEmail } from "@/lib/email";
import { templates } from "@/lib/templates";

function addInterval(date: Date, interval: "WEEKLY" | "MONTHLY") {
  const next = new Date(date);
  if (interval === "WEEKLY") {
    next.setDate(next.getDate() + 7);
  } else {
    next.setMonth(next.getMonth() + 1);
  }
  return next;
}

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const due = await prisma.donation.findMany({
    where: {
      isRecurring: true,
      status: "ACTIVE",
      nextChargeAt: { lte: new Date() }
    },
    include: { user: true, dog: true }
  });

  for (const donation of due) {
    const result = await chargeRecurring({
      amount: donation.amount,
      currency: donation.currency,
      description: `Автодонат для ${donation.dog.name}`
    });

    await prisma.transaction.create({
      data: {
        donationId: donation.id,
        amount: donation.amount,
        currency: donation.currency,
        status: result.status,
        provider: result.provider,
        providerRef: result.id
      }
    });

    await prisma.donation.update({
      where: { id: donation.id },
      data: {
        nextChargeAt: donation.interval
          ? addInterval(new Date(), donation.interval)
          : null
      }
    });

    const template = templates.recurringSuccess(donation.dog.name, donation.amount);
    await sendEmail({
      to: donation.user.email,
      subject: template.subject,
      body: template.body,
      userId: donation.userId
    });
  }

  return NextResponse.json({ processed: due.length });
}
