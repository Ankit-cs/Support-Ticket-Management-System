# Support Ticket Management System

A full stack helpdesk web application where users can submit support tickets and administrators can manage, prioritize, comment on, and resolve them.

This project was built to satisfy the Full Stack Developer Technical Assignment requirements outlined in task.txt. It focuses on clean backend separation, secure role-based access control, an event-driven activity logging system, and a responsive frontend interface.

---

## 1. Project Overview

In many support workflows, keeping track of issues and knowing who changed what can be difficult. This project solves that by providing:
- A straightforward portal for users to submit, edit, and track their tickets.
- An administrative workspace to filter, triage, update status, and respond to tickets.
- An automated event system that logs every major ticket action into an audit trail.

---

## 2. Technology Stack

### Backend
- Runtime: Node.js (v20+)
- Framework: Express.js
- Language: TypeScript (Strict mode)
- Database: MongoDB with Mongoose ODM
- Authentication: JSON Web Tokens (JWT) with bcrypt password hashing

Why this stack:
- Node.js and Express offer a lightweight, non-blocking foundation suitable for handling concurrent API requests.
- TypeScript eliminates common runtime mistakes through compile-time type safety.
- MongoDB document models allow tickets, nested updates, and comment threads to be stored and retrieved naturally.

### Frontend
- Framework: Next.js (App Router)
- Language: TypeScript
- Styling: Tailwind CSS
- Design System: Balanced 60-30-10 color scheme using warm Oat canvas (60%), deep Forest green text and structure (30%), and a vibrant Tomato red accent (10%) for primary buttons and urgent tags.

---

## 3. System Architecture and Folder Structure

The project maintains a clean separation of concerns using the Data Access Object (DAO) and Service Layer patterns.

```text
c:\task\
├── docker-compose.yml              # Container setup for Database, Backend, and Frontend
├── README.md                       # Project documentation
├── backend\
│   ├── app.ts                      # Express application entry point
│   ├── Dockerfile                  # Production container build
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env                        # Environment configuration
│   ├── config\
│   │   ├── config.ts               # Environment variables and cookie options
│   │   └── db.config.ts            # Database connection logic
│   ├── models\
│   │   ├── user.model.ts           # User schema and password hashing
│   │   ├── ticket.model.ts         # Ticket schema
│   │   ├── comment.model.ts        # Comment schema
│   │   └── activity.model.ts       # Activity log schema for events
│   ├── dao\
│   │   ├── user.dao.ts             # Direct database queries for users
│   │   ├── ticket.dao.ts           # Direct database queries, filters, and stats
│   │   ├── comment.dao.ts          # Direct database queries for comments
│   │   └── activity.dao.ts         # Direct database queries for audit logs
│   ├── services\
│   │   ├── auth.service.ts         # Login, registration, and token handling
│   │   ├── ticket.service.ts       # Ticket business logic and event triggering
│   │   └── comment.service.ts      # Comment handling
│   ├── controller\
│   │   ├── auth.controller.ts      # HTTP handlers for auth routes
│   │   ├── ticket.controller.ts    # HTTP handlers for ticket routes
│   │   └── comment.controller.ts   # HTTP handlers for comments
│   ├── routes\
│   │   ├── auth.routes.ts          # Authentication endpoints
│   │   └── ticket.routes.ts        # Ticket and comment endpoints
│   ├── middleware\
│   │   ├── auth.middleware.ts      # JWT verification and Admin check
│   │   └── cookie.middleware.ts    # Cookie parsing helper
│   ├── events\
│   │   ├── ticket.events.ts        # Event emitter definitions
│   │   └── ticket.listeners.ts     # Handlers for logging and notifications
│   └── utils\
│       ├── attachUser.ts           # Non-blocking user context helper
│       ├── errorHandler.ts         # Custom error classes and global handler
│       ├── helper.ts               # Token signing and verification
│       └── tryCatchWrapper.ts      # Async controller wrapper to catch errors
│
└── frontend\
    ├── Dockerfile                  # Frontend container build
    ├── package.json
    ├── tsconfig.json
    ├── .env.local                  # Local API connection URL
    └── src\
        ├── app\
        │   ├── globals.css         # Theme colors and global styles
        │   ├── layout.tsx          # Root layout
        │   └── page.tsx            # Main dashboard, ticket list, and filters
        ├── components\
        │   ├── Navbar.tsx          # Navigation header, role indicator, and actions
        │   ├── AuthModal.tsx       # Sign in and register dialog with demo buttons
        │   ├── CreateTicketModal.tsx # New ticket submission dialog
        │   ├── TicketDetailModal.tsx # Full ticket view, inline editor, and audit timeline
        │   └── StatsCards.tsx      # Admin volume and priority statistics
        └── lib\
            └── api.ts              # Typed API communication functions
```

---

## 4. Database Design

### User Collection (`users`)
Stores registered accounts and their access roles.
- `_id`: Unique identifier (ObjectId)
- `name`: Full name of the user (String)
- `email`: Unique email address used for login (String, indexed)
- `password`: Hashed password using bcrypt (String, hidden from queries by default)
- `role`: Access level (`USER` or `ADMIN`, default: `USER`)
- `createdAt` / `updatedAt`: Timestamps

### Ticket Collection (`tickets`)
Stores the main helpdesk issues raised by users.
- `_id`: Unique identifier (ObjectId)
- `title`: Short summary of the problem (String, max 120 characters)
- `description`: Detailed explanation of the issue (String)
- `category`: Classification (`Technical`, `Billing`, `General`, `Bug`, `Feature`)
- `priority`: Urgency level (`Low`, `Medium`, `High`, `Urgent`, default: `Medium`)
- `status`: Current stage (`Open`, `In Progress`, `Resolved`, `Closed`, default: `Open`)
- `createdBy`: Reference to the User who submitted the ticket (ObjectId, indexed)
- `assignedTo`: Reference to an Admin assigned to resolve the issue (ObjectId, optional)
- `createdAt` / `updatedAt`: Timestamps (indexed for sorting)

### Comment Collection (`comments`)
Stores conversation messages exchanged on a specific ticket.
- `_id`: Unique identifier (ObjectId)
- `ticketId`: Reference to the related ticket (ObjectId, indexed)
- `author`: Reference to the User who wrote the comment (ObjectId)
- `content`: Text message (String)
- `createdAt` / `updatedAt`: Timestamps

### Activity Log Collection (`activitylogs`)
Stores an immutable audit trail of important actions.
- `_id`: Unique identifier (ObjectId)
- `ticketId`: Reference to the ticket where the event occurred (ObjectId, indexed)
- `performedBy`: Reference to the User who triggered the event (ObjectId)
- `event`: Name of the event (`TICKET_CREATED`, `TICKET_UPDATED`, `STATUS_CHANGED`, `COMMENT_ADDED`, `TICKET_RESOLVED`)
- `details`: Key-value information explaining the change, such as old status versus new status (Object)
- `createdAt`: Timestamp

---

## 5. Event-Driven Workflow (Section 4 of task.txt)

Instead of mixing audit logging and notifications directly inside the controller methods, the application uses an event-driven design powered by Node.js EventEmitter.

### How It Works:
1. When a user or administrator performs an action in the service layer, a corresponding event is emitted.
2. The listener in `backend/events/ticket.listeners.ts` catches the event in the background.
3. The listener saves a permanent record to the `ActivityLog` collection and prints a simulated notification.

### Events Handled:
- `TICKET_CREATED`: Fired when a ticket is created. Records title, category, priority, and creator.
- `TICKET_UPDATED`: Fired when title, description, or category is modified. Records the changed fields.
- `STATUS_CHANGED`: Fired when an administrator changes the ticket status. Records both previous and new statuses.
- `TICKET_RESOLVED`: Triggered automatically whenever status is set to `Resolved`. Records timestamp and resolution.
- `COMMENT_ADDED`: Fired when a comment is posted. Records author and a snippet of the comment.

In the user interface, opening any ticket displays this audit trail in chronological order so both the user and administrator have full visibility into what happened.

---

## 6. Authentication, Authorization and Security

- Passwords are encrypted before saving using bcrypt with 10 salt rounds. Plaintext passwords are never stored or returned in queries.
- Authentication uses JSON Web Tokens (JWT). The token contains the user identifier, role, and email.
- Tokens can be sent either via an HTTP-only cookie (`accessToken`) or inside the `Authorization: Bearer <token>` header.
- Access control is handled by two Express middleware functions:
  - `authMiddleware`: Verifies the token and loads user information onto the request object. Blocks unauthenticated requests with a 401 response.
  - `requireAdmin`: Checks whether the user has the `ADMIN` role. Blocks non-administrators with a 403 response.
- Users can only view, edit, and delete their own tickets. Open tickets can be edited, but tickets already marked as `Resolved` or `Closed` are protected from user modification.
- Administrators have permission to view all submitted tickets, update status, adjust priority, and reply to any ticket.

---

## 7. REST API Documentation

### Base URL: `http://localhost:5000/api`

### Authentication Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| POST | `/auth/register` | Public | Create a new user or administrator account |
| POST | `/auth/login` | Public | Authenticate credentials and receive a token |
| POST | `/auth/logout` | Public | Clear the authentication cookie |
| GET | `/auth/me` | Logged In | Return the current user's profile |

#### Register Payload Example:
```json
{
  "name": "Alex Johnson",
  "email": "alex@example.com",
  "password": "password123",
  "role": "USER"
}
```

#### Login Payload Example:
```json
{
  "email": "alex@example.com",
  "password": "password123"
}
```

---

### Ticket Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| POST | `/tickets` | Logged In | Submit a new support ticket |
| GET | `/tickets` | Logged In | List tickets. Users see their own; Admins see all. Supports `status`, `priority`, `category`, `search`, `page`, and `limit` |
| GET | `/tickets/stats` | Admin Only | Return total tickets, status counts, and priority breakdown |
| GET | `/tickets/:id` | Owner / Admin | Retrieve full ticket details, comments, and activity audit log |
| PUT | `/tickets/:id` | Owner / Admin | Update ticket title, description, or category |
| PATCH | `/tickets/:id/status` | Admin Only | Change ticket status (`Open`, `In Progress`, `Resolved`, `Closed`) |
| DELETE | `/tickets/:id` | Owner / Admin | Remove a ticket |

#### Create Ticket Payload Example:
```json
{
  "title": "Cannot access invoice page",
  "description": "Clicking on the billing tab returns a 404 page.",
  "category": "Billing",
  "priority": "High"
}
```

#### Update Status Payload Example:
```json
{
  "status": "In Progress"
}
```

---

### Comment Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| POST | `/tickets/:id/comments` | Owner / Admin | Add a new reply to the ticket |
| GET | `/tickets/:id/comments` | Owner / Admin | List all comments associated with the ticket |

#### Add Comment Payload Example:
```json
{
  "content": "We have investigated the billing route and deployed a fix."
}
```

---

## 8. Step-by-Step Setup and Running Locally

### Prerequisites
- Node.js version 18 or newer
- MongoDB running locally on port 27017 or a cloud MongoDB Atlas connection string

### Step 1: Start the Backend Server

1. Open a terminal and navigate to the backend directory:
   ```powershell
   cd c:\task\backend
   ```

2. Confirm your `.env` configuration file exists with the following values:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/supportticket
   JWT_SECRET=super_secret_jwt_key_ticket_management_2026
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:3000
   ```

3. Start the server in development mode:
   ```powershell
   npm run dev
   ```
   The backend API will run on `http://localhost:5000`.

### Step 2: Start the Frontend Application

1. Open a second terminal window and navigate to the frontend directory:
   ```powershell
   cd c:\task\frontend
   ```

2. Confirm your `.env.local` contains:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

3. Start the Next.js development server:
   ```powershell
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser.

---

## 9. Running with Docker Compose (Optional)

If you have Docker installed, the entire system (MongoDB, Backend, and Frontend) can be started with a single command from the project root:

```powershell
cd c:\task
docker-compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`
- MongoDB: `localhost:27017`

---

## 10. Quick Demo Credentials

For convenience during evaluation, the sign-in modal in the frontend includes one-click demo fill buttons:

- **Standard User**: `user@client.com` with password `user123`
- **Administrator**: `admin@support.com` with password `admin123`

---

## 11. Architectural Decisions and Interview Talking Points

1. **Why use an Event Emitter for Activity Logs?**
   In standard applications, developers often write audit log inserts directly into controller functions. If logging fails, the whole request might crash. By using an EventEmitter, logging runs asynchronously and separately from the main HTTP response cycle, keeping the business logic clean and decoupled.

2. **Why DAO and Service Layer separation?**
   Controllers handle HTTP status codes, query validation, and cookies. Services contain business rules such as checking whether a user is allowed to edit a resolved ticket. DAOs contain direct Mongoose queries. This structure makes testing, maintenance, and future database migrations straightforward.

3. **Why Next.js with the 60-30-10 color scheme?**
   Next.js App Router provides fast server-side and client-side rendering. Using the Oat (60%), Forest (30%), and Tomato (10%) palette creates a calm, modern interface where the Tomato red color immediately draws user attention to primary call-to-action buttons and urgent tickets.
#   S u p p o r t - T i c k e t - M a n a g e m e n t - S y s t e m  
 