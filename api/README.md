# GeekHub Library Management System — API

A backend API for managing a library's books, borrowing requests, study spaces and room bookings. Built with **NestJS**, **TypeScript**, **Prisma ORM** and **PostgreSQL**.

## Features

### Authentication and access control

- Patron registration and login.
- Password hashing with bcrypt.
- JWT-based authentication.
- Role-based access control for Patrons and Librarians.
- Public registration creates Patron accounts; Librarian accounts are provisioned through database seeding.

### Book and genre management

- Browse books and genres.
- Retrieve book information, including associated genres.
- Paginated book listings.

### Borrowing management

- Patrons can submit borrowing requests for one or more books.
- Each book in a batch is tracked through its own borrowing request.
- Librarians can approve or reject requests.
- Librarians can mark borrowed books as returned.
- Late-return fines are calculated automatically at KES 10 per day.
- Fine calculation is separated into a reusable, unit-tested function.

### Study space management

- Create and manage library spaces.
- Configure space capacity and descriptions.
- Activate or deactivate spaces.
- Authenticated users can view available spaces.

### Booking management

- Patrons can request bookings for library spaces.
- Librarians can confirm or cancel bookings.
- The API checks for overlapping confirmed bookings.
- Adjacent bookings are allowed.
- Invalid dates, past dates and invalid time ranges are rejected.
- Conflicting booking requests return HTTP 409.

## Technology stack

- NestJS
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT and Passport
- bcrypt
- Jest

## Project setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the `api` directory.

Configure the database connection and the librarian seed credentials:

```env
DATABASE_URL="your-postgresql-connection-string"

LIBRARIAN_NAME="Library Administrator"
LIBRARIAN_EMAIL="librarian@example.com"
LIBRARIAN_PASSWORD="your-secure-password"
```

Also configure the JWT secret required by the authentication module.

**Do not commit `.env` files or expose passwords, database credentials or JWT secrets.**

### 3. Apply database migrations

```bash
npx prisma migrate deploy
```

### 4. Generate the Prisma client

```bash
npx prisma generate
```

### 5. Seed the database

```bash
npx prisma db seed
```

The seed process creates the initial genres, sample books and Librarian account.

## Running the application

```bash
# Development
npm run start

# Development with watch mode
npm run start:dev

# Production
npm run start:prod
```

The API runs on port `3000` by default.

## API endpoints

All protected endpoints require a JWT bearer token in the Authorization header.

### Authentication

| Method | Endpoint         | Access |
| ------ | ---------------- | ------ |
| POST   | `/auth/register` | Public |
| POST   | `/auth/login`    | Public |

### Borrowing

| Method | Endpoint                            | Access    |
| ------ | ----------------------------------- | --------- |
| POST   | `/borrow-requests`                  | Patron    |
| GET    | `/admin/borrow-requests`            | Librarian |
| PATCH  | `/admin/borrow-requests/:id`        | Librarian |
| PATCH  | `/admin/borrow-requests/:id/return` | Librarian |

### Spaces

| Method | Endpoint      | Access             |
| ------ | ------------- | ------------------ |
| GET    | `/spaces`     | Authenticated user |
| POST   | `/spaces`     | Librarian          |
| PATCH  | `/spaces/:id` | Librarian          |

### Bookings

| Method | Endpoint              | Access    |
| ------ | --------------------- | --------- |
| POST   | `/bookings`           | Patron    |
| GET    | `/admin/bookings`     | Librarian |
| PATCH  | `/admin/bookings/:id` | Librarian |

### Books

| Method | Endpoint     | Access    | Purpose                    |
| ------ | ------------ | --------- | -------------------------- |
| POST   | `/books`     | Librarian | Create a book              |
| GET    | `/books`     | Public    | List books with pagination |
| GET    | `/books/:id` | Public    | Retrieve a book            |
| PATCH  | `/books/:id` | Librarian | Update a book              |
| DELETE | `/books/:id` | Librarian | Delete a book              |

### Genres

| Method | Endpoint      | Access | Purpose          |
| ------ | ------------- | ------ | ---------------- |
| POST   | `/genres`     | Public | Create a genre   |
| GET    | `/genres`     | Public | List genres      |
| GET    | `/genres/:id` | Public | Retrieve a genre |
| PATCH  | `/genres/:id` | Public | Update a genre   |
| DELETE | `/genres/:id` | Public | Delete a genre   |

## Business rules

- New borrowing requests start with `PENDING` status.
- Librarians control approval, rejection and return processing.
- Due dates are supplied during approval.
- Late fines are calculated using the number of days overdue and the configured daily rate.
- New bookings start with `PENDING` status.
- Only confirmed bookings block overlapping time slots.
- A booking cannot be confirmed if it conflicts with another confirmed booking for the same space and date.
- Only Librarians can administer borrowing requests, bookings and spaces.

## Testing

Run the automated test suite:

```bash
npm test -- --runInBand
```

Run the production build:

```bash
npm run build
```

The project includes unit tests covering authentication, books, genres, borrowing requests, fine calculation, bookings and spaces.

## Project status

The core backend functionality has been implemented and tested.

Online fine payment integration is not included in the current core implementation.

## License

This project is developed as part of the GeekHub Library Management System.
