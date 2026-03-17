import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { storeUpload } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    await requireUser();
    const formData = await request.formData();
    const file = formData.get("file");
    const dogId = formData.get("dogId");

    if (!(file instanceof File) || typeof dogId !== "string") {
      return NextResponse.json({ error: "Нужны файл и dogId" }, { status: 400 });
    }

    const dog = await prisma.dog.findUnique({ where: { id: dogId } });
    if (!dog) {
      return NextResponse.json({ error: "Собака не найдена" }, { status: 404 });
    }

    const stored = await storeUpload(file);
    const media = await prisma.media.create({
      data: {
        dogId,
        type: stored.type,
        url: stored.url,
        previewUrl: stored.previewUrl
      }
    });

    return NextResponse.json({ ok: true, media });
  } catch (error) {
    const message = (error as Error).message;
    if (message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Нужно войти" }, { status: 401 });
    }
    if (message === "FILE_TOO_LARGE") {
      return NextResponse.json({ error: "Файл больше 50 МБ" }, { status: 400 });
    }
    if (message === "UNSUPPORTED_TYPE") {
      return NextResponse.json({ error: "Неподдерживаемый формат" }, { status: 400 });
    }
    return NextResponse.json({ error: "Ошибка загрузки" }, { status: 500 });
  }
}
