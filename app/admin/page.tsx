import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import AdminPanel from "@/components/AdminPanel";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "STAFF") {
    return (
      <div className="container-px mx-auto py-16 max-w-2xl">
        <div className="card p-8">
          <h1 className="font-display text-3xl">Доступ ограничен</h1>
          <p className="text-sm text-ink/70 mt-2">Нужны права сотрудника приюта.</p>
        </div>
      </div>
    );
  }

  const [dogs, shelters] = await Promise.all([
    prisma.dog.findMany({ include: { shelter: true }, orderBy: { createdAt: "desc" } }),
    prisma.shelter.findMany({ orderBy: { name: "asc" } })
  ]);

  const safeDogs = JSON.parse(JSON.stringify(dogs));
  const safeShelters = JSON.parse(JSON.stringify(shelters));

  return (
    <div className="container-px mx-auto py-10">
      <AdminPanel initialDogs={safeDogs} shelters={safeShelters} />
    </div>
  );
}
