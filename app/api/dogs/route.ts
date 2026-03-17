import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const dogs = await prisma.dog.findMany({
    where: { status: "AVAILABLE" },
    include: { shelter: true, media: true }
  });
  return NextResponse.json({ dogs });
}
