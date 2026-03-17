import { NextResponse } from "next/server";
import { clearSession, getSessionToken } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST() {
  const token = getSessionToken();
  if (token) {
    await prisma.session.deleteMany({ where: { token } });
  }
  clearSession();
  return NextResponse.json({ ok: true });
}
