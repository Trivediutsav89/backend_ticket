# Support Ticket Management API

Backend API for a company helpdesk system where employees raise tickets, support staff handle them, and managers track everything.

## Features

- JWT Authentication with bcrypt password hashing
- Role-Based Access Control (MANAGER, SUPPORT, USER)
- Ticket lifecycle management: OPEN → IN_PROGRESS → RESOLVED → CLOSED
- Ticket comments with access control
- Status transition logging
- Swagger documentation

## Setup

1. Install dependencies:
```bash
npm install
```

2. Run the server:
```bash
npm start
```

The server will start on `http://localhost:3000`

## Default Credentials

A default MANAGER user is created on first run:
- Email: admin@example.com
- Password: admin123

## Roles

| Role | Description |
|------|-------------|
| MANAGER | Full access to all operations |
| SUPPORT | Can view assigned tickets, update status, assign tickets |
| USER | Can create tickets, view own tickets, add comments |

## API Endpoints

### Authentication
- `POST /auth/login` - Login (public)

### Users (MANAGER only)
- `POST /users` - Create user
- `GET /users` - List all users

### Tickets
- `POST /tickets` - Create ticket (USER, MANAGER)
- `GET /tickets` - Get tickets (role-based)
- `PATCH /tickets/:id/assign` - Assign ticket (MANAGER, SUPPORT)
- `PATCH /tickets/:id/status` - Update status (MANAGER, SUPPORT)
- `DELETE /tickets/:id` - Delete ticket (MANAGER)

### Comments
- `POST /tickets/:id/comments` - Add comment
- `GET /tickets/:id/comments` - List comments
- `PATCH /comments/:id` - Edit comment (author or MANAGER)
- `DELETE /comments/:id` - Delete comment (author or MANAGER)

## Validation Rules

- Title: minimum 5 characters
- Description: minimum 10 characters
- Priority: LOW, MEDIUM, HIGH
- Status: OPEN → IN_PROGRESS → RESOLVED → CLOSED (sequential only)

## Swagger Documentation

Access Swagger UI at: `http://localhost:3000/docs`

## Testing

1. Login as MANAGER to get token
2. Create SUPPORT and USER accounts via POST /users
3. Use tokens to test role-specific flows

Example login:
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

## Database

SQLite database is created automatically on first run. The database file is `database.sqlite` in the project root.
