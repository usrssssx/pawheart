import { prisma } from "@/lib/db";

export async function sendEmail({
  to,
  subject,
  body,
  userId
}: {
  to: string;
  subject: string;
  body: string;
  userId?: string | null;
}) {
  const notification = await prisma.notification.create({
    data: {
      userId: userId ?? null,
      type: "EMAIL",
      subject,
      body,
      status: "SENT",
      sentAt: new Date()
    }
  });

  if (process.env.NODE_ENV !== "production") {
    console.log("[email:stub]", { to, subject, body });
  }

  return notification;
}

export async function queueEmail(payload: {
  to: string;
  subject: string;
  body: string;
  userId?: string | null;
  delayMs?: number;
}) {
  const delay = payload.delayMs ?? 1000;
  await new Promise((resolve) => setTimeout(resolve, delay));
  return sendEmail(payload);
}
