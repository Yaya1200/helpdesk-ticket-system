'use server';

import { getAuthSession } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { ticketSchema, updateTicketSchema, commentSchema } from '@/lib/validations';

// Use a global Prisma instance in dev to avoid hitting connection limits
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

async function getTicketNumber(): Promise<number> {
  const counter = await prisma.ticketCounter.upsert({
    where: { id: 'singleton' },
    update: { count: { increment: 1 } },
    create: { id: 'singleton', count: 1 },
  });

  return counter.count;
}

export async function createTicket(formData: FormData) {
  const session = await getAuthSession();
  if (!session) throw new Error('Unauthorized');

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const category = formData.get('category') as string;
  const priority = formData.get('priority') as string;

  const result = ticketSchema.safeParse({ title, description, category, priority });
  if (!result.success) {
    throw new Error('Invalid ticket data');
  }

  const ticketNumber = await getTicketNumber();
  const ticketId = `TKT-${String(ticketNumber).padStart(3, '0')}`;

  return prisma.ticket.create({
    data: {
      ticketId,
      title,
      description,
      category: category as any,
      priority: priority as any,
      createdById: session.id,
    },
    include: {
      createdBy: true,
      assignedTo: true,
      comments: true,
    },
  });
}

export async function getTickets(filters?: {
  status?: string;
  priority?: string;
  assignedToId?: string;
  category?: string;
}) {
  const session = await getAuthSession();
  if (!session) throw new Error('Unauthorized');

  const where: any = {};

  if (session.role === 'EMPLOYEE') {
    where.createdById = session.id;
  } else if (session.role === 'TECHNICAL') {
    where.assignedToId = session.id;
  }

  if (filters?.status) where.status = filters.status;
  if (filters?.priority) where.priority = filters.priority;
  if (filters?.category) where.category = filters.category;
  if (filters?.assignedToId && session.role === 'MANAGER') {
    where.assignedToId = filters.assignedToId;
  }

  return prisma.ticket.findMany({
    where,
    include: {
      createdBy: true,
      assignedTo: true,
      comments: {
        include: { user: true },
        orderBy: { createdAt: 'desc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getTicketById(id: string) {
  const session = await getAuthSession();
  if (!session) return null;

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      createdBy: true,
      assignedTo: true,
      comments: {
        include: { user: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  // Return null so the UI can gracefully render "Not Found" or perform a redirect
  if (!ticket) return null;

  // Permission check
  if (session.role === 'EMPLOYEE' && ticket.createdById !== session.id) {
    return null;
  }
  if (session.role === 'TECHNICAL' && ticket.assignedToId !== session.id) {
    return null;
  }

  return ticket;
}

export async function updateTicket(id: string, data: FormData) {
  const session = await getAuthSession();
  if (!session) throw new Error('Unauthorized');

  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) throw new Error('Ticket not found');

  const status = data.get('status') as string | null;
  const priority = data.get('priority') as string | null;
  const assignedToId = data.get('assignedToId') as string | null;

  const result = updateTicketSchema.safeParse({ status, priority, assignedToId });
  if (!result.success) {
    throw new Error('Invalid update data');
  }

  // Permission check
  if (session.role === 'EMPLOYEE') {
    throw new Error('Employees cannot update tickets');
  }
  if (session.role === 'TECHNICAL' && ticket.assignedToId !== session.id) {
    throw new Error('Can only update assigned tickets');
  }

  const updateData: any = {};
  if (status) updateData.status = status;
  if (priority) updateData.priority = priority;
  if (assignedToId !== undefined) updateData.assignedToId = assignedToId || null;

  return prisma.ticket.update({
    where: { id },
    data: updateData,
    include: {
      createdBy: true,
      assignedTo: true,
      comments: {
        include: { user: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });
}

export async function addComment(ticketId: string, formData: FormData) {
  const session = await getAuthSession();
  if (!session) throw new Error('Unauthorized');

  const content = formData.get('content') as string;
  const result = commentSchema.safeParse({ content });
  if (!result.success) {
    throw new Error('Invalid comment');
  }

  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) throw new Error('Ticket not found');

  // Permission check
  if (session.role === 'EMPLOYEE' && ticket.createdById !== session.id) {
    throw new Error('Unauthorized');
  }
  if (session.role === 'TECHNICAL' && ticket.assignedToId !== session.id) {
    throw new Error('Unauthorized');
  }

  return prisma.comment.create({
    data: {
      content,
      ticketId,
      userId: session.id,
    },
    include: {
      user: true,
    },
  });
}

export async function getTechnicalStaff() {
  return prisma.user.findMany({
    where: { role: 'TECHNICAL' },
    select: { id: true, name: true, email: true },
  });
}