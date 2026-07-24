import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.user.update({
    where: { name: 'bunnyverse' },
    data: { isAdmin: true }
  });
  console.log('Rudra (bunnyverse) is now an admin!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
