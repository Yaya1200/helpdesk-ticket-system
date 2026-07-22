'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  getTicketById,
  updateTicket,
  addComment,
  getTechnicalStaff,
} from '@/app/actions/tickets';
import { getAuthSession } from '@/lib/auth';

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string | undefined;

  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [technicalStaff, setTechnicalStaff] = useState<any[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [updateData, setUpdateData] = useState({
    status: '',
    priority: '',
    assignedToId: '',
  });

  useEffect(() => {
    async function loadData() {
      // 1. Prevent running queries if id is missing or invalid
      if (!id || id === 'manage') {
        setLoading(false);
        return;
      }

      try {
        const authSession = await getAuthSession();
        setSession(authSession);

        const ticketData = await getTicketById(id);
        if (ticketData) {
          setTicket(ticketData);
          setUpdateData({
            status: ticketData.status || '',
            priority: ticketData.priority || '',
            assignedToId: ticketData.assignedToId || '',
          });
        }

        if (authSession?.role === 'MANAGER') {
          const staff = await getTechnicalStaff();
          setTechnicalStaff(staff);
        }
      } catch (error) {
        console.error('Failed to load ticket:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id]);

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim() || !id) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.set('content', commentText);
      await addComment(id, formData);
      setCommentText('');

      const updatedTicket = await getTicketById(id);
      setTicket(updatedTicket);
    } catch (error) {
      console.error('Failed to add comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdateTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      if (updateData.status) formData.set('status', updateData.status);
      if (updateData.priority) formData.set('priority', updateData.priority);
      if (updateData.assignedToId !== undefined) {
        formData.set('assignedToId', updateData.assignedToId || '');
      }

      const result = await updateTicket(id, formData);
      setTicket(result);
      setShowUpdateForm(false);
    } catch (error) {
      console.error('Failed to update ticket:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading ticket...</div>;
  }

  if (!ticket) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Ticket Not Found</h2>
          <p className="text-slate-600 mb-6">
            The requested ticket does not exist or has been removed.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => router.push('/dashboard')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition text-sm cursor-pointer"
            >
              Back to Dashboard
            </button>
            <Link
              href="/tickets"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition"
            >
              View All Tickets
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/tickets" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
        ← Back to Tickets
      </Link>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="px-6 py-6 border-b border-slate-200">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm font-mono text-slate-600">{ticket.ticketId}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                  {ticket.status?.replace('_', ' ')}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                  {ticket.priority}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">{ticket.title}</h1>
              <p className="text-sm text-slate-600 mt-2">
                Created by {ticket.createdBy?.name || 'User'} •{' '}
                {new Date(ticket.createdAt).toLocaleDateString()}
              </p>
            </div>

            {(session?.role === 'MANAGER' || session?.role === 'TECHNICAL') && (
              <button
                onClick={() => setShowUpdateForm(!showUpdateForm)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition text-sm cursor-pointer"
              >
                {showUpdateForm ? 'Cancel' : 'Update'}
              </button>
            )}
          </div>
        </div>

        <div className="px-6 py-6">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Description</h2>
          <p className="text-slate-700 whitespace-pre-wrap">{ticket.description}</p>

          <div className="grid grid-cols-2 gap-6 mt-6 pt-6 border-t border-slate-200">
            <div>
              <p className="text-sm font-medium text-slate-600">Category</p>
              <p className="text-slate-900">{ticket.category?.replace('_', ' ')}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">Assigned To</p>
              <p className="text-slate-900">{ticket.assignedTo?.name || 'Unassigned'}</p>
            </div>
          </div>
        </div>
      </div>

      {showUpdateForm && (session?.role === 'MANAGER' || session?.role === 'TECHNICAL') && (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Update Ticket</h2>
          <form onSubmit={handleUpdateTicket} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-slate-700 mb-1">
                  Status
                </label>
                <select
                  id="status"
                  value={updateData.status}
                  onChange={(e) => setUpdateData({ ...updateData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="OPEN">Open</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>

              <div>
                <label htmlFor="priority" className="block text-sm font-medium text-slate-700 mb-1">
                  Priority
                </label>
                <select
                  id="priority"
                  value={updateData.priority}
                  onChange={(e) => setUpdateData({ ...updateData, priority: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
            </div>

            {session?.role === 'MANAGER' && (
              <div>
                <label htmlFor="assignedTo" className="block text-sm font-medium text-slate-700 mb-1">
                  Assign To
                </label>
                <select
                  id="assignedTo"
                  value={updateData.assignedToId}
                  onChange={(e) => setUpdateData({ ...updateData, assignedToId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Unassigned</option>
                  {technicalStaff.map((staff) => (
                    <option key={staff.id} value={staff.id}>
                      {staff.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 px-4 rounded-lg transition cursor-pointer"
            >
              {isSubmitting ? 'Updating...' : 'Update Ticket'}
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Comments & Activity</h2>

        <div className="space-y-4 mb-6">
          {ticket.comments && ticket.comments.length > 0 ? (
            ticket.comments.map((comment: any) => (
              <div key={comment.id} className="pb-4 border-b border-slate-200 last:border-b-0">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-medium text-slate-900">{comment.user?.name || 'User'}</p>
                  <p className="text-xs text-slate-500">{new Date(comment.createdAt).toLocaleDateString()}</p>
                </div>
                <p className="text-slate-700">{comment.content}</p>
              </div>
            ))
          ) : (
            <p className="text-slate-500 text-sm">No comments yet</p>
          )}
        </div>

        {session && (
          <form onSubmit={handleAddComment} className="space-y-3">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              rows={3}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={isSubmitting || !commentText.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 px-4 rounded-lg transition cursor-pointer"
            >
              {isSubmitting ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        )}
      </div>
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