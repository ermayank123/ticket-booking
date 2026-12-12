# TicketHub – Event Ticket Booking System

A full-stack event ticket booking application. Users can register and log in (JWT), browse and search upcoming events, book tickets and cancel bookings. Admins can add, update and delete events and add seats.

**Tech stack**

| Layer | Technology |
|---|---|
| Backend | Node.js, TypeScript, Express |
| Database | MongoDB Atlas (cloud) with Mongoose |
| Auth | JWT + bcrypt |
| Validation | Zod |
| Frontend | React (Vite), Tailwind CSS, HTML5, CSS3 |
| Tests | Jest, Supertest, mongodb-memory-server (tests only) |

## Project structure

```
ticket-booking/
├── backend/        # REST API (src/, tests/)
├── frontend/       # React SPA
├── docs/screenshots/   # screenshots used in this README
├── prompts/        # AI chat history (unedited)
└── README.md
```

## Features

- Register / login with JWT; protected routes; admin and user roles
- Events: create, list upcoming, search (name, venue, category, date range, price range), update, delete (admin)
- Bookings: book N tickets, view my bookings, cancel (owner only, before the event starts)
- Admin: add seats to an event
- Responsive UI with search/filter, booking modal with live total, disabled Book button for sold-out or started events

## Business rules implemented

- Event codes are unique (create and update are rejected with a clear error)
- Tickets must be a whole number of at least 1 and not more than seats available; invalid requests leave seats unchanged
- Past events cannot be booked
- Each booking stores user, event, tickets, total price (price at booking time × tickets), booking time and status (confirmed / cancelled)
- Only the booking owner can cancel, only before the event starts, and never twice; cancelling returns the seats
- Seat updates are atomic, so concurrent bookings cannot oversell

## Design notes

- Layers: routes → services → Mongoose models (single responsibility, easy to test)
- Central error handling with a custom `AppError`
- Zod schemas validate all input
- New registrations are always normal users; the admin is created by the seed script

## Setup

### Prerequisites
- Node.js 18+ and npm
- A free MongoDB Atlas account

### 1. MongoDB Atlas (online database)
1. Create a free **M0** cluster at https://www.mongodb.com/cloud/atlas
2. **Database Access** → add a database user (username + password, read/write any database)
3. **Network Access** → add IP `0.0.0.0/0` (development)
4. **Connect → Drivers → Node.js** → copy the connection string and add the database name:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ticket_booking?retryWrites=true&w=majority`

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env        # on Windows: copy .env.example .env
# edit .env: set MONGODB_URI and a long random JWT_SECRET
npm run seed                # creates the admin user and sample events
npm run dev                 # http://localhost:5000
```

Seeded admin: `admin@example.com` / `Admin@123`

### 3. Frontend
```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173 (proxies /api to :5000)
```

### Environment variables (backend/.env)
| Name | Description |
|---|---|
| PORT | API port (default 5000) |
| MONGODB_URI | Atlas connection string |
| JWT_SECRET | secret used to sign tokens |
| JWT_EXPIRES_IN | token lifetime, e.g. `1d` |
| CLIENT_ORIGIN | allowed frontend origin |

## API

| Method | Path | Access |
|---|---|---|
| POST | /api/auth/register | public |
| POST | /api/auth/login | public |
| GET | /api/events | user |
| GET | /api/events/search?name&venue&category&from&to&minPrice&maxPrice | user |
| POST | /api/events | admin |
| PUT | /api/events/:id | admin |
| DELETE | /api/events/:id | admin |
| POST | /api/events/:id/add-seats `{ "seats": 50 }` | admin |
| POST | /api/events/:id/book `{ "tickets": 2 }` | user |
| GET | /api/bookings/me | user |
| POST | /api/bookings/:id/cancel | booking owner |

## Screenshots

![Login](docs/screenshots/login.png)
![Events](docs/screenshots/events.png)
![Book modal](docs/screenshots/book.png)
![My bookings](docs/screenshots/bookings.png)
![Admin](docs/screenshots/admin.png)

## Testing

```bash
cd backend
npm test                # run the suite
npm run test:coverage   # with coverage
```

Tests use an in-memory MongoDB so they never touch the Atlas database. The first run downloads a `mongod` binary.

### Test report

```
<paste the real output of `npm run test:coverage` here>
```

## My AI Usage

> Edit every `< >` part so this matches what you actually did. It must be truthful.

**AI tools used:** Claude (Anthropic) in claude.ai chat. <add others if any>

**How I used them**
- I gave Claude the kata brief and asked it to generate the project: the Express/TypeScript API, Mongoose models, services, Zod validation, Jest/Supertest tests, the React + Tailwind frontend and the first version of this README.
- I used Claude to troubleshoot MongoDB Atlas setup (connection string, `bad auth`, network access) and npm/jest setup errors.
- <what I reviewed, changed, debugged or wrote myself>

**Reflection:** <your own reflection: what AI sped up, what you had to verify or fix, what you learned about the business rules and about testing, and what you would do differently>

**Note on commit history:** the first version of the code and tests was generated by AI as a whole and then committed in logical steps, so those commits do not show a real test-first process. <describe the parts where you did real Red-Green-Refactor, if any>

The complete, unedited AI chat history is in the `prompts/` folder (credentials redacted).
