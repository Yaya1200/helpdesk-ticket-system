# Quick Start Guide - Helpdesk Ticket Management System

## Getting Started in 5 Minutes

### 1. Start the Development Server

```bash
cd /vercel/share/v0-project
pnpm dev
```

The server will start at `http://localhost:3000`

### 2. Access the Application

Open your browser and go to: `http://localhost:3000`

You'll be automatically redirected to the login page.

### 3. Log In with Demo Credentials

Choose a role and log in:

**Manager** (Full access):
- Email: `manager1@company.com`
- Password: `password123`

**Technical Staff** (Handle assigned tickets):
- Email: `tech1@company.com`
- Password: `password123`

**Employee** (Create & view own tickets):
- Email: `emp1@company.com`
- Password: `password123`

### 4. Explore Features

#### As an Employee:
1. Dashboard shows your open/assigned/resolved tickets
2. Click "New Ticket" to create a support ticket
3. Fill in title, description, category, and priority
4. View your tickets in the ticket list
5. Click on a ticket to view details and add comments

#### As Technical Staff:
1. Dashboard shows tickets assigned to you
2. Click on assigned tickets to view details
3. Click "Update" to change status or add comments
4. Track progress from In Progress → Resolved
5. Add updates on fixes you've made

#### As a Manager:
1. Dashboard shows all system tickets and statistics
2. View all tickets in the ticket list
3. Click tickets to view and assign to staff members
4. Click "Update" to change priority, status, or reassign
5. Monitor team workload and ticket resolution

### 5. Key Pages

| Page | URL | What You Do |
|------|-----|-----------|
| Dashboard | `/dashboard` | View overview and stats |
| Tickets | `/tickets` | Browse and filter tickets |
| New Ticket | `/tickets/new` | Create a new support request |
| Ticket Detail | `/tickets/[id]` | View full details and comments |
| Login | `/login` | Sign into account |
| Register | `/register` | Create new account |

### 6. Try These Actions

#### Create a Ticket (as Employee):
1. Login with emp1@company.com
2. Click "Create New Ticket"
3. Fill in:
   - Title: "Laptop WiFi not working"
   - Description: "Unable to connect to office network"
   - Category: "IT Support"
   - Priority: "High"
4. Click "Create Ticket"
5. You'll see the new ticket with ID like "TKT-001"

#### Assign a Ticket (as Manager):
1. Login with manager1@company.com
2. Go to "Tickets"
3. Click on the unassigned ticket you just created
4. Click "Update"
5. Select a technical staff member from "Assign To"
6. Change status to "Assigned"
7. Click "Update Ticket"

#### Work on a Ticket (as Technical):
1. Login with tech1@company.com
2. Go to "Tickets" - see only assigned tickets
3. Click on a ticket
4. Click "Update" and change status to "In Progress"
5. Add a comment like "Started investigating the WiFi issue"
6. Update status to "Resolved" when done
7. Add final comment with solution details

#### Confirm Resolution (as Employee):
1. Login with emp1@company.com
2. Go to "Tickets"
3. View the resolved ticket
4. Read the technical update and close if satisfied

### 7. Test Filters

1. Go to `/tickets`
2. Use dropdowns to filter by:
   - **Status**: OPEN, ASSIGNED, IN_PROGRESS, RESOLVED, CLOSED
   - **Priority**: LOW, MEDIUM, HIGH, CRITICAL
   - **Category**: IT_SUPPORT, FACILITIES, HR, OTHER

### 8. View Demo Data

The database is pre-seeded with:
- 2 managers
- 3 technical staff members
- 3 employees
- 15 sample tickets in various states
- Realistic ticket descriptions and assignments

## Database Info

- **Database**: Supabase PostgreSQL
- **Status**: ✅ Already migrated and seeded
- **Pre-loaded Data**: 15 sample tickets

## Troubleshooting

### Server Won't Start?
```bash
# Ensure .env.local has correct credentials
cat .env.local

# Check if port 3000 is available
lsof -i :3000

# Kill any existing process if needed
kill -9 $(lsof -t -i :3000)

# Then start again
pnpm dev
```

### Can't Login?
- Verify email is exactly: `manager1@company.com` (or other demo user)
- Password is: `password123`
- Check browser allows cookies (required for JWT token)
- Try private/incognito window if cookies are blocked

### Tickets Not Showing?
- Make sure you're logged in
- Employees only see their own tickets
- Technical staff only see assigned tickets
- Managers see all tickets
- Try filtering by "All" status

### Database Connection Issue?
- Verify `.env.local` has correct DATABASE_URL
- Check Supabase project is accessible
- Ensure network connection is active
- Check PostgreSQL credentials are correct

## Common Tasks

### Create a New User Account
1. Go to `/register`
2. Enter email, password, name, and role
3. Select role: Employee, Technical Staff, or Manager
4. Click "Create Account"
5. Redirected to dashboard on success

### Search for a Specific Ticket
1. Go to `/tickets`
2. Look for the ticket ID (e.g., TKT-001)
3. Use filters to narrow down by status/priority/category
4. Click "View" to open ticket details

### Close a Resolved Ticket
1. Login as the employee who created it
2. Go to `/tickets`
3. Click on the resolved ticket
4. (Currently shows resolved status - closure is automatic when status changes to CLOSED)

## Performance Tips

- Dashboard loads instantly with cached data
- Filtering happens server-side for efficiency
- Comments load with ticket details
- Large ticket lists use lazy loading

## Next Steps

After exploring:
1. Try all three roles to see different permissions
2. Create your own test tickets
3. Test the full workflow from creation to resolution
4. Add comments to tickets to see activity tracking
5. Check how filters narrow down the ticket list

## Need Help?

Check the full documentation:
- `README.md` - Complete setup and features
- `IMPLEMENTATION_SUMMARY.md` - Technical details

## Have Fun!

The system is fully functional and ready to explore. Try all features, test different user roles, and experience the complete helpdesk workflow.

---

**Happy ticketing!** 🎫
