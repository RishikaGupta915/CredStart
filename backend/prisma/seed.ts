import { PrismaClient, OrderStatus } from '@prisma/client';
import { FIXED_MENU } from './seedData';

const prisma = new PrismaClient();

async function main() {
  // seed menu
  await prisma.menuItem.createMany({
    data: FIXED_MENU.map((item) => ({
      ...item,
      isDaily: false,
      isNew: false
    })),
    skipDuplicates: true
  });

  // seed students
  const students = [
    { email: 'alex@uni.edu', name: 'Alex Student', studentId: 'STD-4492', credits: 1240 },
    { email: 'john@uni.edu', name: 'John Doe', studentId: 'STD-1102', credits: 450 },
    { email: 'sara@uni.edu', name: 'Sara Lee', studentId: 'STD-2231', credits: 820 },
    { email: 'mike@uni.edu', name: 'Mike Chen', studentId: 'STD-3312', credits: 310 }
  ];

  for (const s of students) {
    await prisma.student.upsert({
      where: { email: s.email },
      update: { credits: s.credits, name: s.name, studentId: s.studentId },
      create: s
    });
  }

  // seed daily menu
  const daily = [
    { name: 'Choco Pastry', credits: 120, category: 'Special' },
    { name: 'Mango Lassi', credits: 60, category: 'Special' }
  ];

  for (const item of daily) {
    await prisma.menuItem.create({
      data: { ...item, isDaily: true, isNew: true }
    });
  }

  // seed an order
  const student = await prisma.student.findFirst({ where: { email: 'alex@uni.edu' } });
  if (student) {
    const orderIdCounter = await prisma.counter.upsert({
      where: { key: 'order' },
      update: { value: { increment: 1 } },
      create: { key: 'order', value: 991 }
    });

    await prisma.order.create({
      data: {
        orderId: `#${orderIdCounter.value}`,
        studentId: student.id,
        studentName: student.name,
        total: 72,
        status: OrderStatus.PREPARING,
        items: [
          { name: 'Veg Masala Toast', credits: 30, qty: 2 },
          { name: 'Egg Puff', credits: 12, qty: 1 }
        ]
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
