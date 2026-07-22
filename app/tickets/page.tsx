import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getAuthSession } from '@/lib/auth';
import { getTickets } from '@/app/actions/tickets';

export default async function TicketsListPage() {
  const session = await getAuthSession();
  if (!session) redirect('/login');

  // Fetch all accessible tickets for the logged-in user
  const tickets = await getTickets();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tickets</h1>
          <p className="text-sm text-slate-500">
            View and manage support requests
          </p>
        </div>
        <Link
          href="/dashboard"
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium py-1.5 px-3 rounded-lg border border-slate-300 transition"
        >
          Dashboard
        </Link>
      </div>

      {/* Ticket List */}
      <div className="space-y-3">
        {tickets && tickets.length > 0 ? (
          tickets.map((ticket: any) => (
            <Link
              key={ticket.id}
              href={`/tickets/${ticket.id}`}
              className="block bg-white rounded-xl border border-slate-200 p-4 hover:border-blue-400 hover:shadow-sm transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-slate-500 font-semibold">
                    #{ticket.ticketId ?? ticket.id}
                  </span>
                  <h2 className="text-base font-semibold text-slate-900">
                    {ticket.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(
                      ticket.status
                    )}`}
                  >
                    {ticket.status?.replace('_', ' ')}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getPriorityColor(
                      ticket.priority
                    )}`}
                  >
                    {ticket.priority}
                  </span>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
            No tickets found.
          </div>
        )}
      </div>
    </div>
  );
}

function getStatusColor(status?: string): string {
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

function getPriorityColor(priority?: string): string {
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