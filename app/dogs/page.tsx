import { prisma } from "@/lib/db";
import DogExplorer from "@/components/DogExplorer";

export default async function DogsPage() {
  const dogs = await prisma.dog.findMany({
    where: { status: "AVAILABLE" },
    include: { shelter: true, media: true },
    orderBy: { createdAt: "desc" }
  });

  const safeDogs = JSON.parse(JSON.stringify(dogs));

  return (
    <div className="container-px mx-auto py-10 space-y-8">
      <div>
        <h1 className="section-title">Каталог собак</h1>
        <p className="text-sm text-ink/70 mt-2">
          Фильтруйте по возрасту, размеру, характеру и расстоянию до вас. Обновление без перезагрузки.
        </p>
      </div>
      <DogExplorer initialDogs={safeDogs} />
    </div>
  );
}
