import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  await prisma.comment.deleteMany({});
  await prisma.ticket.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.ticketCounter.deleteMany({});

  console.log('✓ Cleared existing data');

  // Create managers
  const managers = await Promise.all([
    prisma.user.create({
      data: {
        email: 'manager1@company.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Abel Manager',
        role: 'MANAGER',
      },
    }),
    prisma.user.create({
      data: {
        email: 'manager2@company.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Samuel Manager',
        role: 'MANAGER',
      },
    }),
  ]);

  console.log('✓ Created 2 managers');

  // Create technical staff
  const technicalStaff = await Promise.all([
    prisma.user.create({
      data: {
        email: 'tech1@company.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Daniel Tech',
        role: 'TECHNICAL',
      },
    }),
    prisma.user.create({
      data: {
        email: 'tech2@company.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Elbetel Tech',
        role: 'TECHNICAL',
      },
    }),
    prisma.user.create({
      data: {
        email: 'tech3@company.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Helen Tech',
        role: 'TECHNICAL',
      },
    }),
  ]);

  console.log('✓ Created 3 technical staff members');

  // Create employees
  const employees = await Promise.all([
    prisma.user.create({
      data: {
        email: 'emp1@company.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Yared Employee',
        role: 'EMPLOYEE',
      },
    }),
    prisma.user.create({
      data: {
        email: 'emp2@company.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Ermiyas Employee',
        role: 'EMPLOYEE',
      },
    }),
    prisma.user.create({
      data: {
        email: 'emp3@company.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Elias Employee',
        role: 'EMPLOYEE',
      },
    }),
  ]);

  console.log('✓ Created 3 employees');

  // Initialize ticket counter
  await prisma.ticketCounter.create({
    data: { id: 'singleton', count: 0 },
  });

  // Create sample tickets
  const ticketDescriptions = [
    {
      title: 'Laptop not connecting to WiFi',
      description:
        'My laptop is unable to connect to the office WiFi network. I can see the network in the list but it fails to connect. I tried restarting both the laptop and router but the issue persists.',
      category: 'IT_SUPPORT',
      priority: 'HIGH',
      status: 'ASSIGNED',
      createdById: employees[0].id,
      assignedToId: technicalStaff[0].id,
    },
    {
      title: 'Printer ink cartridge needs replacement',
      description:
        'The printer on the 3rd floor is showing a low ink warning. We need to order and install new ink cartridges to keep operations running smoothly.',
      category: 'FACILITIES',
      priority: 'MEDIUM',
      status: 'OPEN',
      createdById: employees[1].id,
      assignedToId: null,
    },
    {
      title: 'Need access to project management tool',
      description:
        'I just joined the team and need access to the project management tool. My username is emp2@company.com. Please grant me the necessary permissions.',
      category: 'IT_SUPPORT',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      createdById: employees[1].id,
      assignedToId: technicalStaff[1].id,
    },
    {
      title: 'Office AC temperature control not working',
      description:
        'The air conditioning thermostat on the 2nd floor seems to be malfunctioning. The temperature keeps fluctuating and is difficult to control.',
      category: 'FACILITIES',
      priority: 'HIGH',
      status: 'OPEN',
      createdById: employees[2].id,
      assignedToId: null,
    },
    {
      title: 'Update employee handbook',
      description:
        'The employee handbook needs to be updated with the new remote work policy. Please review and publish the updated version by end of week.',
      category: 'HR',
      priority: 'LOW',
      status: 'ASSIGNED',
      createdById: employees[0].id,
      assignedToId: technicalStaff[2].id,
    },
    {
      title: 'Monitor display is flickering',
      description:
        'The dual monitor setup at my desk is experiencing intermittent flickering. The issue happens randomly throughout the day and makes it hard to work.',
      category: 'IT_SUPPORT',
      priority: 'MEDIUM',
      status: 'RESOLVED',
      createdById: employees[1].id,
      assignedToId: technicalStaff[0].id,
    },
    {
      title: 'Software license renewal reminder',
      description:
        'Several software licenses are expiring next month. Please process the renewal orders to ensure we maintain continuous service.',
      category: 'IT_SUPPORT',
      priority: 'HIGH',
      status: 'ASSIGNED',
      createdById: employees[2].id,
      assignedToId: technicalStaff[1].id,
    },
    {
      title: 'Parking lot line painting needed',
      description:
        'The parking lot lines are faded and need to be repainted. This should be done during the weekend to minimize disruption.',
      category: 'FACILITIES',
      priority: 'LOW',
      status: 'OPEN',
      createdById: employees[0].id,
      assignedToId: null,
    },
    {
      title: 'Annual review schedule setup',
      description:
        'We need to set up the schedule for annual reviews this quarter. Please coordinate with managers to identify available dates.',
      category: 'HR',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      createdById: employees[1].id,
      assignedToId: technicalStaff[2].id,
    },
    {
      title: 'VPN connection issues',
      description:
        'Remote workers are experiencing frequent VPN disconnections. This is affecting productivity and needs urgent attention.',
      category: 'IT_SUPPORT',
      priority: 'CRITICAL',
      status: 'IN_PROGRESS',
      createdById: employees[2].id,
      assignedToId: technicalStaff[0].id,
    },
    {
      title: 'Office supplies delivery delayed',
      description:
        'The office supplies order was supposed to arrive today but has been delayed. Please follow up with the supplier for ETA.',
      category: 'FACILITIES',
      priority: 'LOW',
      status: 'ASSIGNED',
      createdById: employees[0].id,
      assignedToId: technicalStaff[1].id,
    },
    {
      title: 'Email account setup for new hire',
      description:
        'New employee joining next week. Please create email account and set up necessary software licenses before arrival.',
      category: 'IT_SUPPORT',
      priority: 'HIGH',
      status: 'RESOLVED',
      createdById: employees[1].id,
      assignedToId: technicalStaff[2].id,
    },
    {
      title: 'Conference room booking system update',
      description:
        'The conference room booking system needs to be updated to support the new meeting room on the 4th floor.',
      category: 'IT_SUPPORT',
      priority: 'MEDIUM',
      status: 'OPEN',
      createdById: employees[2].id,
      assignedToId: null,
    },
    {
      title: 'Benefits enrollment deadline reminder',
      description:
        'Please remind all employees about the benefits enrollment deadline. Extended deadline is end of this month.',
      category: 'HR',
      priority: 'MEDIUM',
      status: 'CLOSED',
      createdById: employees[0].id,
      assignedToId: technicalStaff[0].id,
    },
    {
      title: 'Database backup verification',
      description:
        'Need to verify that all database backups are running correctly and being stored securely. Critical for disaster recovery.',
      category: 'IT_SUPPORT',
      priority: 'CRITICAL',
      status: 'ASSIGNED',
      createdById: employees[1].id,
      assignedToId: technicalStaff[1].id,
    },
  ];

  let ticketCount = 0;

  for (const desc of ticketDescriptions) {
    ticketCount++;
    const ticketId = `TKT-${String(ticketCount).padStart(3, '0')}`;

    await prisma.ticket.create({
      data: {
        ticketId,
        title: desc.title,
        description: desc.description,
        category: desc.category as any,
        priority: desc.priority as any,
        status: desc.status as any,
        createdById: desc.createdById,
        assignedToId: desc.assignedToId,
      },
    });
  }

  console.log(`✓ Created ${ticketCount} sample tickets`);

  // Create some sample comments
  const firstTicket = await prisma.ticket.findFirst({
    where: { status: 'IN_PROGRESS' },
  });

  if (firstTicket) {
    await prisma.comment.create({
      data: {
        content: 'I have started investigating this issue. Will update with findings soon.',
        ticketId: firstTicket.id,
        userId: technicalStaff[0].id,
      },
    });

    console.log('✓ Created sample comments');
  }

  // Update ticket counter
  await prisma.ticketCounter.update({
    where: { id: 'singleton' },
    
    data: { count: ticketCount },
  });

  console.log('✅ Database seed completed successfully!');
  console.log('\n📋 Demo Credentials:');
  console.log('   Manager: manager1@company.com / password123');
  console.log('   Technical: tech1@company.com / password123');
  console.log('   Employee: emp1@company.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
