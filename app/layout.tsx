import "./globals.css";
import type { Metadata } from "next";
import { Noto_Sans, Noto_Serif } from "next/font/google";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";

const display = Noto_Serif({
  subsets: ["latin", "cyrillic"],
  variable: "--font-display"
});

const sans = Noto_Sans({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans"
});

export const metadata: Metadata = {
  title: "PawHeart — помощь, которая находит дом",
  description: "Персональная поддержка бездомных собак, прозрачные донаты и ответственное усыновление.",
  metadataBase: new URL("http://localhost:3000")
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className={`${display.variable} ${sans.variable}`}>
      <body className="font-sans">
        <div className="min-h-screen flex flex-col">
          <NavBar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
