'use client';

import { AuthSession } from '@/lib/auth';
import { logoutAction } from '@/app/actions/auth';
import Link from 'next/link';

export function Header({ session }: { session: AuthSession }) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">HD</span>
              </div>
              <span className="font-semibold text-slate-900 hidden sm:inline">Helpdesk</span>
            </Link>

            <nav className="hidden md:flex gap-6">
              <Link href="/dashboard" className="text-slate-600 hover:text-slate-900 text-sm font-medium">
                Dashboard
              </Link>
              <Link href="/tickets" className="text-slate-600 hover:text-slate-900 text-sm font-medium">
                Tickets
              </Link>
              {session.role === 'MANAGER' && (
                <Link href="/tickets/manage" className="text-slate-600 hover:text-slate-900 text-sm font-medium">
                  Manage
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-900">{session.name}</p>
              <p className="text-xs text-slate-500">{session.role.replace('_', ' ')}</p>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition"
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </div>
    </header>
  );
}
