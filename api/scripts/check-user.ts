import { prisma } from '../src/config/prisma';

async function main() {
  const users = await prisma.user.findMany({
    where: {
      OR: [{ phone: '9876543210' }, { username: '9876543210' }]
    },
    select: { id: true, phone: true, username: true, name: true, role: true, isActive: true }
  });
  console.log(JSON.stringify(users, null, 2));
  await prisma.$disconnect();
}

main().catch(console.error);
