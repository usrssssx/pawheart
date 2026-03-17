import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaff();
    const dogs = await prisma.dog.findMany({ include: { shelter: true } });
    return NextResponse.json({ dogs });
  } catch (error) {
    const message = (error as Error).message;
    if (message === "UNAUTHORIZED") return NextResponse.json({ error: "Нужно войти" }, { status: 401 });
    if (message === "FORBIDDEN") return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
    return NextResponse.json({ error: "Ошибка" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireStaff();
    const body = await request.json();
    const {
      name,
      ageMonths,
      size,
      temperament,
      gender,
      story,
      medical,
      shelterId,
      mainImageUrl
    } = body ?? {};

    if (!name || !ageMonths || !size || !temperament || !gender || !story || !medical || !shelterId) {
      return NextResponse.json({ error: "Заполните все поля" }, { status: 400 });
    }

    const dog = await prisma.dog.create({
      data: {
        name,
        ageMonths: Number(ageMonths),
        size,
        temperament,
        gender,
        story,
        medical,
        shelterId,
        mainImageUrl: mainImageUrl || null
      }
    });

    return NextResponse.json({ dog });
  } catch (error) {
    const message = (error as Error).message;
    if (message === "UNAUTHORIZED") return NextResponse.json({ error: "Нужно войти" }, { status: 401 });
    if (message === "FORBIDDEN") return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
    return NextResponse.json({ error: "Ошибка" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    await requireStaff();
    const body = await request.json();
    const { id, ...data } = body ?? {};

    if (!id) {
      return NextResponse.json({ error: "Нужен id" }, { status: 400 });
    }

    const dog = await prisma.dog.update({
      where: { id },
      data
    });

    return NextResponse.json({ dog });
  } catch (error) {
    const message = (error as Error).message;
    if (message === "UNAUTHORIZED") return NextResponse.json({ error: "Нужно войти" }, { status: 401 });
    if (message === "FORBIDDEN") return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
    return NextResponse.json({ error: "Ошибка" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await requireStaff();
    const body = await request.json();
    const { id } = body ?? {};

    if (!id) {
      return NextResponse.json({ error: "Нужен id" }, { status: 400 });
    }

    const dog = await prisma.dog.update({
      where: { id },
      data: { status: "HIDDEN" }
    });

    return NextResponse.json({ dog });
  } catch (error) {
    const message = (error as Error).message;
    if (message === "UNAUTHORIZED") return NextResponse.json({ error: "Нужно войти" }, { status: 401 });
    if (message === "FORBIDDEN") return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
    return NextResponse.json({ error: "Ошибка" }, { status: 500 });
  }
}
