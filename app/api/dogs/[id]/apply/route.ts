import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { queueEmail } from "@/lib/email";
import { templates } from "@/lib/templates";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const { message } = body ?? {};

    if (!message || message.length < 10) {
      return NextResponse.json({ error: "Добавьте сообщение от 10 символов" }, { status: 400 });
    }

    const dog = await prisma.dog.findUnique({ where: { id: params.id } });
    if (!dog) {
      return NextResponse.json({ error: "Собака не найдена" }, { status: 404 });
    }

    const application = await prisma.adoptionApplication.create({
      data: {
        userId: user.id,
        dogId: dog.id,
        message
      }
    });

    const template = templates.applicationReceived(dog.name);
    await queueEmail({
      to: user.email,
      subject: template.subject,
      body: template.body,
      userId: user.id,
      delayMs: 800
    });

    return NextResponse.json({ ok: true, applicationId: application.id });
  } catch (error) {
    if ((error as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Нужно войти" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка" }, { status: 500 });
  }
}
