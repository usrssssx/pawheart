import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const dog = await prisma.dog.findUnique({
    where: { id: params.id },
    include: { shelter: true, media: true }
  });

  if (!dog) {
    return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  }

  return NextResponse.json({ dog });
}
