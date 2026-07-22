import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getAuthSession } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function DashboardPage() {
  const session = await getAuthSession();
  if (!session) redirect('/login');

  let stats = { open: 0, assigned: 0, inProgress: 0, resolved: 0, closed: 0 };
  let recentTickets: any[] = [];

  if (session.role === 'MANAGER') {
    const tickets = await prisma.ticket.findMany({
      include: { createdBy: true, assignedTo: true },
    });

    stats = {
      open: tickets.filter(t => t.status === 'OPEN').length,
      assigned: tickets.filter(t => t.status === 'ASSIGNED').length,
      inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
      resolved: tickets.filter(t => t.status === 'RESOLVED').length,
      closed: tickets.filter(t => t.status === 'CLOSED').length,
    };

    recentTickets = tickets.slice(0, 5);
  } else if (session.role === 'TECHNICAL') {
    const tickets = await prisma.ticket.findMany({
      where: { assignedToId: session.id },
      include: { createdBy: true },
    });

    stats = {
      open: tickets.filter(t => t.status === 'ASSIGNED').length,
      assigned: 0,
      inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
      resolved: tickets.filter(t => t.status === 'RESOLVED').length,
      closed: tickets.filter(t => t.status === 'CLOSED').length,
    };

    recentTickets = tickets.slice(0, 5);
  } else {
    const tickets = await prisma.ticket.findMany({
      where: { createdById: session.id },
      include: { assignedTo: true },
    });

    stats = {
      open: tickets.filter(t => t.status === 'OPEN').length,
      assigned: tickets.filter(t => t.status === 'ASSIGNED').length,
      inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
      resolved: tickets.filter(t => t.status === 'RESOLVED').length,
      closed: tickets.filter(t => t.status === 'CLOSED').length,
    };

    recentTickets = tickets.slice(0, 5);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Welcome, {session.name}</h1>
        <p className="text-slate-600 mt-2">Here&apos;s an overview of your tickets</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Open" value={stats.open} color="bg-blue-50 text-blue-700" />
        {session.role !== 'TECHNICAL' && (
          <StatCard label="Assigned" value={stats.assigned} color="bg-yellow-50 text-yellow-700" />
        )}
        <StatCard label="In Progress" value={stats.inProgress} color="bg-purple-50 text-purple-700" />
        <StatCard label="Resolved" value={stats.resolved} color="bg-green-50 text-green-700" />
        <StatCard label="Closed" value={stats.closed} color="bg-slate-50 text-slate-700" />
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-slate-900">Recent Tickets</h2>
          <Link href="/tickets" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            View all →
          </Link>
        </div>

        {recentTickets.length === 0 ? (
          <div className="px-6 py-8 text-center text-slate-500">
            No tickets yet. {session.role === 'EMPLOYEE' && <Link href="/tickets/new" className="text-blue-600 hover:text-blue-700">Create one</Link>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-t border-slate-200 bg-slate-50">
                  <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Ticket ID</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Title</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Priority</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-slate-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentTickets.map((ticket) => (
                  <tr key={ticket.id} className="border-t border-slate-200 hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-mono text-slate-600">{ticket.ticketId}</td>
                    <td className="px-6 py-4 text-sm text-slate-900">{ticket.title}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                        {ticket.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <Link href={`/tickets/${ticket.id}`} className="text-blue-600 hover:text-blue-700">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {session.role === 'EMPLOYEE' && (
        <Link
          href="/tickets/new"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition"
        >
          Create New Ticket
        </Link>
      )}
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className={`rounded-lg p-4 ${color} border border-current/10`}>
      <p className="text-xs font-medium opacity-75">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'OPEN':
      return 'bg-blue-100 text-blue-700';
    case 'ASSIGNED':
      return 'bg-yellow-100 text-yellow-700';
    case 'IN_PROGRESS':
      return 'bg-purple-100 text-purple-700';
    case 'RESOLVED':
      return 'bg-green-100 text-green-700';
    case 'CLOSED':
      return 'bg-slate-100 text-slate-700';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}

function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'CRITICAL':
      return 'bg-red-100 text-red-700';
    case 'HIGH':
      return 'bg-orange-100 text-orange-700';
    case 'MEDIUM':
      return 'bg-yellow-100 text-yellow-700';
    case 'LOW':
      return 'bg-green-100 text-green-700';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}
