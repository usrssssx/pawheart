import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { stringify } from "csv-stringify/sync";
import PDFDocument from "pdfkit";
import { formatDate } from "@/lib/utils";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") ?? "csv";

    const transactions = await prisma.transaction.findMany({
      where: { donation: { userId: user.id } },
      include: { donation: { include: { dog: true } } }
    });

    if (format === "pdf") {
      const doc = new PDFDocument({ margin: 40 });
      const chunks: Buffer[] = [];

      const endPromise = new Promise((resolve) => doc.on("end", resolve));
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.fontSize(18).text("PawHeart — отчёт по транзакциям", { align: "left" });
      doc.moveDown();
      doc.fontSize(10).text(`Пользователь: ${user.name} (${user.email})`);
      doc.moveDown();

      transactions.forEach((tx) => {
        doc
          .fontSize(11)
          .text(
            `${formatDate(tx.createdAt)} • ${tx.donation.dog.name} • ${tx.amount} ₽ • ${tx.status}`
          );
      });

      doc.end();

      await endPromise;
      const pdfBuffer = Buffer.concat(chunks);

      return new NextResponse(pdfBuffer, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": "attachment; filename=transactions.pdf"
        }
      });
    }

    const records = transactions.map((tx) => ({
      date: formatDate(tx.createdAt),
      dog: tx.donation.dog.name,
      amount: tx.amount,
      currency: tx.currency,
      status: tx.status,
      provider: tx.provider
    }));

    const csv = stringify(records, { header: true });

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=transactions.csv"
      }
    });
  } catch (error) {
    if ((error as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Нужно войти" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка" }, { status: 500 });
  }
}
