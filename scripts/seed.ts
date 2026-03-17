import { prisma } from "../lib/db";
import bcrypt from "bcryptjs";

async function main() {
  await prisma.notification.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.adoptionApplication.deleteMany();
  await prisma.media.deleteMany();
  await prisma.dog.deleteMany();
  await prisma.shelter.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  const [adminHash, userHash] = await Promise.all([
    bcrypt.hash("admin123", 10),
    bcrypt.hash("user123", 10)
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@pawheart.ru",
      name: "Админ PawHeart",
      passwordHash: adminHash,
      role: "STAFF"
    }
  });

  const user = await prisma.user.create({
    data: {
      email: "user@pawheart.ru",
      name: "Анна Власова",
      passwordHash: userHash,
      role: "USER"
    }
  });

  const shelters = await prisma.shelter.createMany({
    data: [
      {
        name: "Тёплый дом",
        description: "Приют в тихом районе, специализируемся на реабилитации после травм.",
        address: "ул. Солнечная, 14",
        city: "Москва",
        phone: "+7 (495) 111-22-33",
        email: "shelter1@pawheart.ru",
        lat: 55.751244,
        lng: 37.618423
      },
      {
        name: "Лапы рядом",
        description: "Дом временного пребывания с медицинским блоком и волонтёрской школой.",
        address: "пр-т Мира, 28",
        city: "Мытищи",
        phone: "+7 (495) 222-33-44",
        email: "shelter2@pawheart.ru",
        lat: 55.910553,
        lng: 37.736278
      },
      {
        name: "Новый хвост",
        description: "Работаем над социализацией и поиском семей, проводим открытые встречи.",
        address: "ул. Лесная, 9",
        city: "Подольск",
        phone: "+7 (495) 333-44-55",
        email: "shelter3@pawheart.ru",
        lat: 55.439398,
        lng: 37.560024
      }
    ]
  });

  const shelterList = await prisma.shelter.findMany();

  const dogData = [
    {
      name: "Бим",
      ageMonths: 18,
      size: "MEDIUM",
      temperament: "PLAYFUL",
      gender: "М",
      story: "Бим любит бегать по утрам и обожает людей. С ним легко начать активный день.",
      medical: "Привит, обработан от паразитов.",
      mainImageUrl: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?q=80&w=1200",
      shelterId: shelterList[0].id
    },
    {
      name: "Лада",
      ageMonths: 36,
      size: "LARGE",
      temperament: "CALM",
      gender: "Ж",
      story: "Лада спокойна и внимательна, любит неспешные прогулки и уютные вечера.",
      medical: "Чипирована, стерилизована.",
      mainImageUrl: "https://images.unsplash.com/photo-1507146426996-ef05306b995a?q=80&w=1200",
      shelterId: shelterList[1].id
    },
    {
      name: "Рыжик",
      ageMonths: 10,
      size: "SMALL",
      temperament: "ACTIVE",
      gender: "М",
      story: "Смелый и любопытный, быстро обучается и любит интерактивные игры.",
      medical: "Прививки по возрасту.",
      mainImageUrl: "https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=1200",
      shelterId: shelterList[2].id
    },
    {
      name: "Снежка",
      ageMonths: 24,
      size: "MEDIUM",
      temperament: "SHY",
      gender: "Ж",
      story: "Снежке нужно немного времени, чтобы довериться, но потом она раскрывается полностью.",
      medical: "Здорова, обработана.",
      mainImageUrl: "https://images.unsplash.com/photo-1517423440428-a5a00ad493e8?q=80&w=1200",
      shelterId: shelterList[0].id
    }
  ];

  for (const dog of dogData) {
    const created = await prisma.dog.create({ data: dog });
    await prisma.media.create({
      data: {
        dogId: created.id,
        type: "IMAGE",
        url: created.mainImageUrl ?? "",
        previewUrl: created.mainImageUrl ?? ""
      }
    });
  }

  await prisma.donation.create({
    data: {
      userId: user.id,
      dogId: (await prisma.dog.findFirst({ where: { name: "Бим" } }))!.id,
      amount: 1500,
      currency: "RUB",
      isRecurring: true,
      interval: "MONTHLY",
      nextChargeAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30)
    }
  });

  await prisma.adoptionApplication.create({
    data: {
      userId: user.id,
      dogId: (await prisma.dog.findFirst({ where: { name: "Лада" } }))!.id,
      message: "Готовы познакомиться, у нас есть опыт ухода за крупными собаками."
    }
  });

  console.log("Seed complete");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
