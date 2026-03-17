import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import DogDetailClient from "@/components/DogDetailClient";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const dog = await prisma.dog.findUnique({
    where: { id: params.id },
    include: { shelter: true }
  });

  if (!dog) return {};

  return {
    title: `${dog.name} — PawHeart` ,
    description: dog.story,
    openGraph: {
      title: `${dog.name} ищет дом` ,
      description: dog.story,
      images: dog.mainImageUrl ? [dog.mainImageUrl] : []
    }
  };
}

export default async function DogPage({ params }: { params: { id: string } }) {
  const dog = await prisma.dog.findUnique({
    where: { id: params.id },
    include: { shelter: true, media: true }
  });

  if (!dog) return notFound();

  const safeDog = JSON.parse(JSON.stringify(dog));

  return (
    <div className="container-px mx-auto py-10 space-y-10">
      <DogDetailClient dog={safeDog} />
    </div>
  );
}
