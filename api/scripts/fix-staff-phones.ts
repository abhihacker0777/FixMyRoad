import { prisma } from '../src/config/prisma';

async function main() {
  // The officer demo user seeded with phone 9876543210 conflicts with citizen OTP login.
  // Staff (OFFICER/ADMIN) must NOT have phone numbers that could be used for citizen OTP.
  // Fix: remove the phone from this officer entry — they must log in via username/password.
  const updated = await prisma.user.updateMany({
    where: {
      phone: '9876543210',
      role: 'OFFICER'
    },
    data: {
      phone: null
    }
  });
  console.log(`[Fix] Cleared phone from ${updated.count} OFFICER account(s) with conflicting phone.`);

  // Verify
  const check = await prisma.user.findMany({
    where: { phone: '9876543210' },
    select: { id: true, phone: true, username: true, role: true }
  });
  console.log('[Remaining users with phone 9876543210]:', JSON.stringify(check));
  await prisma.$disconnect();
}

main().catch(console.error);
