# Helpdesk Ticket Management System

A comprehensive employee helpdesk ticketing system built with Next.js (App Router), TypeScript, Prisma, and PostgreSQL. Employees can report issues, technical staff resolve them, and managers coordinate assignments.

## Features

- **Role-Based Access Control**: Manager, Technical Staff, and Employee roles with tailored permissions.
- **Ticket Management**: Create, view, update, and track tickets through a structured workflow.
- **Ticket Workflow**: Open → Assigned → In Progress → Resolved → Closed.
- **Comments & Activity**: Add comments to tickets and track timeline updates.
- **Filtering & Search**: Filter tickets by status, priority, category, and assigned staff.
- **Dashboard**: Role-specific dashboards with quick metrics and actionable tickets.
- **Authentication**: Custom JWT-based authentication stored in secure HttpOnly cookies.

---

## User Roles

### Manager
- View all tickets system-wide and view team workload.
- Assign or reassign tickets to technical employees.
- Change ticket priority and status.

### Technical Employee
- View tickets assigned directly to them.
- Update status (`Assigned` → `In Progress` → `Resolved`).
- Add comments and activity updates to tickets.

### Employee
- Create new tickets.
- View their own submitted tickets.
- Confirm resolution (`Resolved` → `Closed`).
- Add comments to their tickets.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL (Supabase / Self-hosted)
- **ORM**: Prisma 6
- **Script Runner**: `tsx`
- **Authentication**: JWT (`jsonwebtoken`) with HttpOnly cookies
- **Form Handling**: React Hook Form
- **Validation**: Zod
- **Styling**: Tailwind CSS & Base UI / Shadcn
- **Password Hashing**: `bcryptjs`

---

## Setup Instructions (From Scratch)

Follow these steps after cloning the repository to get the application running on your local machine:

### 1. Prerequisites

- Node.js 18+
- Package manager (`npm` or `pnpm`)
- PostgreSQL database (Supabase or local instance)

### 2. Clone & Install Dependencies

```bash
# Clone the repository
git clone <your-repo-url>
cd helpdesk-system

# Install all project dependencies
npm install