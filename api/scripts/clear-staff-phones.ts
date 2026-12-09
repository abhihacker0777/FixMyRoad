import { prisma } from '../src/config/prisma';

async function main() {
  // Ensure ALL staff (non-citizen) accounts have no phone numbers
  // Staff must always log in with username + password, never OTP
  const updated = await prisma.user.updateMany({
    where: {
      role: { in: ['OFFICER', 'ADMIN', 'SUPER_ADMIN'] },
      phone: { not: null }
    },
    data: { phone: null }
  });
  console.log(`[Fix] Cleared phone from ${updated.count} staff account(s).`);
  
  // Show all staff
  const staff = await prisma.user.findMany({
    where: { role: { in: ['OFFICER', 'ADMIN', 'SUPER_ADMIN'] } },
    select: { id: true, username: true, name: true, role: true, phone: true, isActive: true }
  });
  console.log('[Staff accounts]:', JSON.stringify(staff, null, 2));
  await prisma.$disconnect();
}

main().catch(console.error);
