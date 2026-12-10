import argon2 from 'argon2';
import { prisma } from '../src/lib/prisma';

async function main() {
  const officerHash = await argon2.hash('Officer@123');
  const adminHash = await argon2.hash('Admin@123');
  const superHash = await argon2.hash('SuperAdmin@123');

  await prisma.user.upsert({
    where: { username: 'officer1' },
    update: {},
    create: {
      username: 'officer1',
      name: 'Field Engineer (MCD)',
      role: 'OFFICER',
      passwordHash: officerHash,
      isActive: true
    }
  });

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      name: 'Portal Administrator',
      role: 'ADMIN',
      passwordHash: adminHash,
      isActive: true
    }
  });

  await prisma.user.upsert({
    where: { username: 'superadmin' },
    update: {},
    create: {
      username: 'superadmin',
      name: 'National Command Director',
      role: 'SUPER_ADMIN',
      passwordHash: superHash,
      isActive: true
    }
  });

  const mcd = await prisma.authority.upsert({
    where: { code: 'MCD' },
    update: {},
    create: {
      code: 'MCD',
      name: 'Municipal Corporation of Delhi',
      nameHi: 'दिल्ली नगर निगम',
      type: 'MUNICIPAL_CORP',
      nodalOfficerName: 'Executive Engineer (Roads)',
      nodalPhone: '1913'
    }
  });

  const nhai = await prisma.authority.upsert({
    where: { code: 'NHAI' },
    update: {},
    create: {
      code: 'NHAI',
      name: 'National Highways Authority of India',
      nameHi: 'भारतीय राष्ट्रीय राजमार्ग प्राधिकरण',
      type: 'NHAI',
      nodalOfficerName: 'Regional Officer (NHAI)',
      nodalPhone: '1033'
    }
  });

  const jurisdiction = await prisma.jurisdiction.upsert({
    where: { code: 'DL-ND' },
    update: {},
    create: {
      code: 'DL-ND',
      name: 'New Delhi Central',
      nameHi: 'नई दिल्ली मध्य',
      state: 'Delhi',
      district: 'New Delhi',
      city: 'New Delhi',
      minLat: 28.5,
      maxLat: 28.7,
      minLng: 77.1,
      maxLng: 77.3
    }
  });

  const existingRules = await prisma.slaRule.count();
  if (existingRules === 0) {
    await prisma.slaRule.createMany({
      data: [
        {
          roadCategory: 'NATIONAL_HIGHWAY',
          severity: 'CRITICAL',
          resolutionHours: 24,
          warningHours: 4
        },
        { roadCategory: 'ARTERIAL', severity: 'HIGH', resolutionHours: 48, warningHours: 8 },
        { roadCategory: 'ARTERIAL', severity: 'MEDIUM', resolutionHours: 72, warningHours: 12 },
        { roadCategory: 'RESIDENTIAL', severity: 'LOW', resolutionHours: 120, warningHours: 24 }
      ]
    });
  }

  const existingComplaints = await prisma.complaint.count();
  if (existingComplaints === 0) {
    const now = Date.now();
    const c1 = await prisma.complaint.create({
      data: {
        complaintCode: 'IN-NHAI-2026-9021',
        authorityId: nhai.id,
        jurisdictionId: jurisdiction.id,
        latitude: 28.6139,
        longitude: 77.209,
        address: 'KM 14.2 NH-48 Express Highway, Mahipalpur Flyover Descent, New Delhi',
        pincode: '110037',
        category: 'CAVE_IN',
        severity: 'CRITICAL',
        roadCategory: 'NATIONAL_HIGHWAY',
        description: 'Deep asphalt cave-in near expressway exit ramp causing traffic hazard.',
        photoUrl: '/emblem.svg',
        status: 'IN_PROGRESS',
        priorityScore: 95,
        slaHours: 24,
        slaDeadline: new Date(now - 6 * 3600 * 1000),
        slaBreached: true,
        escalationLevel: 3,
        assignedOfficerName: 'Er. Rajesh Sharma',
        assignedOfficerPhone: '1033'
      }
    });

    const c2 = await prisma.complaint.create({
      data: {
        complaintCode: 'IN-LOCAL-2026-7200',
        authorityId: mcd.id,
        jurisdictionId: jurisdiction.id,
        latitude: 28.6289,
        longitude: 77.2195,
        address: 'Connaught Place Outer Circle, Block B, New Delhi',
        pincode: '110001',
        category: 'POTHOLE',
        severity: 'HIGH',
        roadCategory: 'ARTERIAL',
        description: 'Large water-filled pothole near pedestrian crossing.',
        photoUrl: '/emblem.svg',
        status: 'SUBMITTED',
        priorityScore: 85,
        slaHours: 48,
        slaDeadline: new Date(now + 18 * 3600 * 1000),
        slaBreached: false,
        escalationLevel: 0,
        assignedOfficerName: 'Er. Rajesh Sharma',
        assignedOfficerPhone: '1913'
      }
    });

    const c3 = await prisma.complaint.create({
      data: {
        complaintCode: 'IN-LOCAL-2026-4110',
        authorityId: mcd.id,
        jurisdictionId: jurisdiction.id,
        latitude: 28.5921,
        longitude: 77.227,
        address: 'Lodhi Road Institutional Area, New Delhi',
        pincode: '110003',
        category: 'BROKEN_SURFACE',
        severity: 'MEDIUM',
        roadCategory: 'ARTERIAL',
        description: 'Resurfaced damaged shoulder and sealed edge cracks.',
        photoUrl: '/emblem.svg',
        resolutionPhotoUrl: '/emblem.svg',
        resolutionRemarks: 'Hot-mix asphalt patching completed and compacted.',
        status: 'RESOLVED',
        priorityScore: 65,
        slaHours: 72,
        slaDeadline: new Date(now + 24 * 3600 * 1000),
        slaBreached: false,
        escalationLevel: 0,
        assignedOfficerName: 'Er. Rajesh Sharma',
        assignedOfficerPhone: '1913',
        citizenRating: 5,
        resolvedAt: new Date(now - 2 * 3600 * 1000)
      }
    });

    await prisma.escalationLog.create({
      data: {
        complaintId: c1.id,
        fromLevel: 2,
        toLevel: 3,
        reason: 'SLA breached by 6 hours on National Highway critical cave-in',
        escalatedToTitle: 'Ministry Command Center'
      }
    });

    await prisma.auditLog.createMany({
      data: [
        {
          complaintId: c1.id,
          action: 'CREATED',
          actorType: 'CITIZEN',
          details: 'Grievance IN-NHAI-2026-9021 registered via FixMyRoad portal'
        },
        {
          complaintId: c1.id,
          action: 'ESCALATED',
          actorType: 'SYSTEM',
          details: 'Escalated to Level 3 Command Center due to SLA timeout'
        },
        {
          complaintId: c2.id,
          action: 'CREATED',
          actorType: 'CITIZEN',
          details: 'Grievance IN-LOCAL-2026-7200 registered'
        },
        {
          complaintId: c3.id,
          action: 'RESOLVED',
          actorType: 'OFFICER',
          details: 'Hot-mix asphalt patching completed and proof uploaded'
        }
      ]
    });
  }

  console.log('Seeded FixMyRoad PostgreSQL database.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
