# Library Management System

A full-stack Library Management System with a **NestJS REST API** and a **React-based patron catalog**. The backend uses TypeScript, Prisma ORM 7 and PostgreSQL; the frontend uses React, Vite, React Router, Axios and Tailwind CSS. The application provides catalog and genre management, authentication, role-based authorization, book search, filtering and inventory tracking.

**Repository:** [misssifuna/library-management-system](https://github.com/misssifuna/library-management-system)

## 1. Project Overview

The system provides an API for managing a library's book catalog and its users.

Its main capabilities include:

- Create, retrieve, update and delete book records.
- Organize books into genres.
- Search books by title or author.
- Filter books by genre.
- Paginate catalog results.
- Register patrons and authenticate users.
- Protect catalog modifications using JWT authentication and role-based authorization.
- Maintain relational integrity between books and genres.
- Maintain a patron reading list in browser storage.
- Register and authenticate patrons through the React client.
- Gate the space-booking interface behind a login check.

## 2. Technology Stack

| Component                 | Technology                                       |
| ------------------------- | ------------------------------------------------ |
| Backend framework         | NestJS 12                                        |
| Frontend framework        | React 19                                         |
| Frontend build tool       | Vite 8                                           |
| Client-side routing       | React Router 7                                   |
| HTTP client               | Axios                                            |
| Frontend styling          | Tailwind CSS 4 and custom responsive CSS         |
| Programming language      | TypeScript                                       |
| ORM                       | Prisma 7                                         |
| Database                  | PostgreSQL                                       |
| Database hosting          | Supabase                                         |
| Database adapter          | Prisma PostgreSQL adapter (`@prisma/adapter-pg`) |
| Authentication            | Passport.js and JWT                              |
| Password hashing          | bcrypt                                           |
| Request validation        | class-validator and class-transformer            |
| Testing                   | Jest                                             |
| Linting                   | Oxlint                                           |
| API documentation/testing | Postman                                          |

## 3. Application Architecture

The application has two parts: the NestJS API in `api/` and the React patron-facing catalog in `client/`. The backend is organized into feature modules, while the client is organized around pages, reusable components and a shared API helper.

```text
api/
├── docs/
│   └── postman_collection.json
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── auth/
│   │   ├── dto/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.module.ts
│   │   ├── jwt.strategy.ts
│   │   ├── jwt-auth.guard.ts
│   │   ├── roles.decorator.ts
│   │   └── roles.guard.ts
│   ├── books/
│   │   ├── dto/
│   │   ├── books.controller.ts
│   │   ├── books.service.ts
│   │   └── books.module.ts
│   ├── genres/
│   │   ├── dto/
│   │   ├── genres.controller.ts
│   │   ├── genres.service.ts
│   │   └── genres.module.ts
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── app.module.ts
│   └── main.ts
├── .env.example
├── package.json
├── prisma7.config.ts
└── ...
```

### Module responsibilities

- **AuthModule:** Registration, login, password hashing, JWT generation and authorization infrastructure.
- **BooksModule:** Book catalog operations, searching, filtering and pagination.
- **GenresModule:** Genre management and book relationship counts.
- **PrismaModule:** Provides a shared PrismaService to feature modules.

The Prisma service uses the PostgreSQL driver adapter to connect to Supabase.

## 4. Database Design

The application uses three primary models.

### User

Stores registered users and their access roles.

| Field     | Description                |
| --------- | -------------------------- |
| id        | Unique user identifier     |
| name      | User's full name           |
| email     | Unique email address       |
| password  | Hashed password            |
| role      | PATRON or LIBRARIAN        |
| createdAt | Account creation timestamp |

### Genre

Stores book categories.

| Field       | Description                |
| ----------- | -------------------------- |
| id          | Unique genre identifier    |
| name        | Unique genre name          |
| description | Optional genre description |
| books       | Related books              |

### Book

Stores catalog records.

| Field         | Description                           |
| ------------- | ------------------------------------- |
| id            | Unique book identifier                |
| title         | Book title                            |
| author        | Book author                           |
| isbn          | Optional unique ISBN                  |
| totalCopies   | Total copies available in the catalog |
| publishedYear | Optional publication year             |
| genreId       | Foreign key referencing Genre         |
| createdAt     | Record creation timestamp             |

### Relationships and integrity

The database uses a one-to-many relationship between Genre and Book.

One genre can have multiple books, while each book belongs to one genre.

The foreign key uses `onDelete: Restrict`, preventing deletion of a genre that still has associated books.

The schema also defines unique constraints for genre names, user emails and non-null ISBN values.

## 5. Installation and Setup

### Requirements

- Node.js and npm
- PostgreSQL database (a Supabase PostgreSQL project can be used)
- Git
- Postman (for API testing)

### Clone the repository

```bash
git clone https://github.com/misssifuna/library-management-system.git

cd library-management-system/api
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a local environment file:

```bash
cp .env.example .env
```

Configure the following variables in `api/.env`:

| Variable           | Purpose                             |
| ------------------ | ----------------------------------- |
| DATABASE_URL       | PostgreSQL connection string        |
| JWT_SECRET         | Secret used to sign and verify JWTs |
| LIBRARIAN_NAME     | Initial Librarian account name      |
| LIBRARIAN_EMAIL    | Initial Librarian email             |
| LIBRARIAN_PASSWORD | Initial Librarian password          |

Generate a strong JWT secret locally:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use your own database connection details and unique credentials. Never commit the actual `.env` file.

### Generate the Prisma Client

```bash
npx prisma generate
```

### Apply database migrations

For a fresh database or an environment being deployed:

```bash
npx prisma migrate deploy
```

For local schema development, Prisma's development migration command can also be used:

```bash
npx prisma migrate dev
```

### Seed the database

```bash
npx prisma db seed
```

The seed process creates or updates:

- Four genres.
- Twenty sample books.
- A Librarian account using the configured environment variables.

The seed script uses upsert logic for genres and the Librarian account, and checks existing books to avoid inserting duplicate sample records.

## 6. Running the Application

Start the development server:

```bash
npm run start:dev
```

The API runs on:

```text
http://localhost:3000
```

The default port is 3000. It can be overridden through the `PORT` environment variable.

## 7. API Endpoints

All endpoints use the base URL:

```text
http://localhost:3000
```

### Authentication

| Method | Endpoint         | Description                         |
| ------ | ---------------- | ----------------------------------- |
| POST   | `/auth/register` | Register a new Patron               |
| POST   | `/auth/login`    | Authenticate a user and issue a JWT |

**Registration example**

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "StrongPassword123"
}
```

Public registration always assigns the `PATRON` role. Role assignment is controlled by the backend, not by registration request data.

**Login example**

```json
{
  "email": "jane@example.com",
  "password": "StrongPassword123"
}
```

A successful authentication response contains:

- `access_token`: signed JWT access token.
- `user`: authenticated user information, excluding the password hash.

Tokens expire after one hour.

### Genres

| Method | Endpoint      | Description         |
| ------ | ------------- | ------------------- |
| POST   | `/genres`     | Create a genre      |
| GET    | `/genres`     | Retrieve all genres |
| GET    | `/genres/:id` | Retrieve one genre  |
| PATCH  | `/genres/:id` | Update a genre      |
| DELETE | `/genres/:id` | Delete a genre      |

Genre results are ordered alphabetically and include the number of books associated with each genre.

A genre cannot be deleted while books reference it.

> Genre endpoints currently do not have role-based route guards. Book write operations have the Librarian restrictions described below.

### Books

| Method | Endpoint     | Description       | Access    |
| ------ | ------------ | ----------------- | --------- |
| POST   | `/books`     | Create a book     | Librarian |
| GET    | `/books`     | Retrieve books    | Public    |
| GET    | `/books/:id` | Retrieve one book | Public    |
| PATCH  | `/books/:id` | Update a book     | Librarian |
| DELETE | `/books/:id` | Delete a book     | Librarian |

**Create book example**

```json
{
  "title": "Things Fall Apart",
  "author": "Chinua Achebe",
  "isbn": "9780435905255",
  "totalCopies": 5,
  "genreId": 1
}
```

The API validates that the specified genre exists before creating or changing a book's genre.

### Search, filtering and pagination

The book listing endpoint supports the following query parameters:

| Parameter | Purpose                    | Default   |
| --------- | -------------------------- | --------- |
| genreId   | Filter by genre identifier | No filter |
| search    | Search title and author    | No search |
| page      | Requested page number      | 1         |
| limit     | Number of results per page | 10        |

The maximum page size is 100 records.

Examples:

```text
GET /books
GET /books?search=Achebe
GET /books?genreId=1
GET /books?page=2&limit=5
GET /books?genreId=1&search=Things&page=1&limit=5
```

Search is case-insensitive and checks both the title and author fields.

Results are ordered alphabetically by title.

The listing response uses the following structure:

```json
{
  "data": [],
  "meta": {
    "total": 20,
    "page": 1,
    "limit": 10,
    "totalPages": 2
  }
}
```

## 8. Authentication and Authorization

The application implements role-based access control with two roles:

- **PATRON:** Can browse the catalog and authenticate.
- **LIBRARIAN:** Can browse the catalog and perform book creation, updating and deletion.

### Authentication flow

1. A user registers through `/auth/register`.
2. The password is hashed using bcrypt before storage.
3. The user receives the PATRON role by default.
4. The user logs in through `/auth/login`.
5. The server verifies the password and issues a signed JWT.
6. The client supplies the token in the Authorization header when accessing protected endpoints.

Example:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### Authorization implementation

The security layer uses:

- `JwtStrategy` to extract and verify bearer tokens.
- `JwtAuthGuard` to protect authenticated routes.
- `@Roles()` to specify permitted roles.
- `RolesGuard` to enforce role restrictions.

The POST, PATCH and DELETE Book endpoints require both authentication and the LIBRARIAN role.

### Access-control responses

| Scenario                                              | HTTP status       |
| ----------------------------------------------------- | ----------------- |
| Missing or invalid authentication                     | 401 Unauthorized  |
| Authenticated Patron attempting a Librarian operation | 403 Forbidden     |
| Authorized Librarian                                  | Request permitted |

## 9. Validation and Error Handling

The application uses a global NestJS `ValidationPipe` configured with:

- `whitelist: true`
- `transform: true`

DTOs validate incoming request bodies and query parameters.

Important validation rules include:

- Required book title and author.
- Valid integer values for `totalCopies` and `genreId`.
- Non-negative inventory counts.
- Valid email addresses during registration and login.
- Minimum password length of eight characters.
- Page numbers and limits within permitted ranges.

The API also handles common errors:

| HTTP status | Meaning                                 |
| ----------- | --------------------------------------- |
| 400         | Invalid request data                    |
| 401         | Authentication required or invalid      |
| 403         | Insufficient permissions                |
| 404         | Requested resource not found            |
| 409         | Duplicate data or conflicting operation |

## 10. Postman Collection

A Postman collection is included at:

```text
api/docs/postman_collection.json
```

Import this file into Postman to access the API requests.

The collection contains requests for:

- Patron registration and login.
- Librarian login.
- Genre CRUD operations.
- Book CRUD operations.
- Book filtering, searching and pagination.

It also includes test scripts that capture access tokens and resource IDs automatically.

Configure these collection variables before testing:

| Variable          | Description                           |
| ----------------- | ------------------------------------- |
| baseUrl           | `http://localhost:3000`               |
| genreId           | Existing genre ID (default `1`)       |
| patronPassword    | Password selected for the test Patron |
| librarianEmail    | Seeded Librarian email                |
| librarianPassword | Seeded Librarian password             |

The Patron email is generated automatically during registration. Login requests save the corresponding JWTs for subsequent requests.

Run registration and login before attempting protected Book operations.

Keep account passwords and JWTs private.

## 11. Testing and Code Quality

Run the automated unit tests:

```bash
npm test -- --runInBand
```

Run the test suite in watch mode:

```bash
npm run test:watch
```

Generate a test coverage report:

```bash
npm run test:cov
```

Run the production build:

```bash
npm run build
```

Run lint checks:

```bash
npm run lint
```

Check migration status:

```bash
npx prisma migrate status
```

### Verification performed

The project was verified through:

- Successful NestJS production compilation.
- Successful Oxlint checks with zero warnings and errors.
- Seven passing Jest tests.
- Successful Prisma migration-status verification.
- Manual HTTP testing against the Supabase PostgreSQL database.
- React client production build completed successfully with `npm run build`.
- Browser verification of catalog loading, book detail pages, author search, title/author sorting and genre filtering.
- Genre and Book CRUD tests.
- Search, filtering and pagination tests.
- Request validation and error-handling tests.
- JWT login and role-based authorization tests.

The Jest tests currently verify service and controller initialization using mocked dependencies. The HTTP integration checks were performed separately against the running API.

## 12. Security Considerations

- Actual credentials belong in the local `.env` file.
- `.env` is excluded from Git tracking.
- `.env.example` contains placeholders only.
- Passwords are stored as bcrypt hashes.
- Public registration cannot assign the LIBRARIAN role.
- Protected Book write operations require a valid JWT and Librarian authorization.
- JWT signing uses a secret supplied through the environment.

Never publish real database connection strings, passwords or JWT secrets.

## 13. Future Improvements

Potential future enhancements include:

- Comprehensive unit and end-to-end testing of business logic.
- Librarian-only protection for Genre modifications.
- Book borrowing and returns.
- Tracking available copies separately from total inventory.
- Book reservation management.
- User account management and password reset.
- Advanced filtering and catalog reporting.
- Deployment and production observability configuration.

## 14. License

This project was developed as an educational Library Management System assignment.

## 15. Patron-Facing React Catalog

The repository includes a React application in `client/`. It provides the patron-facing interface for browsing the library catalog and exploring individual book records.

### Frontend technology

- **React 19** for the user interface.
- **Vite 8** for local development and production builds.
- **React Router 7** for client-side navigation.
- **Axios** for HTTP requests to the NestJS API.
- **Tailwind CSS 4** through the Vite plugin, alongside custom responsive CSS.

### Client setup

Run these commands from the repository root:

```bash
cd client
npm install
cp .env.example .env
```

Set the API base URL in `client/.env`:

```dotenv
VITE_API_URL=http://localhost:3000
```

Start the client:

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Keep the NestJS API running in a separate terminal at the URL configured by `VITE_API_URL`.

### Catalog features

- **Catalog home (`/`):** displays books retrieved from `GET /books`.
- **Book details (`/books/:id`):** loads an individual book using its route ID and `GET /books/:id`.
- **Live search:** searches by book title and author, with a 350 ms debounce and timer cleanup.
- **Genre filtering:** loads available genres from `GET /genres` and filters the catalog by genre.
- **Sorting:** sorts the fetched results by title or author in the browser.
- **Request states:** provides loading indicators and skeletons, error feedback with retry, and an empty-results message.

### Client structure

```text
client/
├── src/
│   ├── components/
│   │   ├── BookCard.jsx
│   │   ├── BookGrid.jsx
│   │   ├── GenreFilter.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── SearchBar.jsx
│   ├── context/
│   │   └── ReadingListContext.jsx
│   ├── lib/
│   │   └── api.js
│   ├── pages/
│   │   ├── BookDetail.jsx
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   └── SpaceBookingPage.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── .env.example
├── package.json
└── vite.config.js
```

### Production build

From the `client/` directory, run:

```bash
npm run build
```

Vite writes the production assets to `client/dist/`.

The client uses the API's existing CORS configuration. For local development, run the API and client as separate processes. The development URLs are `http://localhost:3000` for the API and `http://localhost:5173` for the client.

### Reading list, authentication and booking milestone

The client now includes:

- A Context + `useReducer` reading list with `ADD_BOOK`, `REMOVE_BOOK` and `CLEAR_LIST` actions.
- Reading-list restoration from and persistence to browser `localStorage`.
- Add/remove controls on book cards and a live reading-list count in the navigation bar.
- Controlled login and registration forms connected to `POST /auth/login` and `POST /auth/register`.
- JWT storage under `library_access_token` and user details under `library_user`.
- A `ProtectedRoute` that redirects unauthenticated visitors to `/login` and preserves their intended destination.
- A protected `/booking` route with a controlled space, date, start-time and end-time form.

**Booking integration note:** the current NestJS API does not yet expose a space-booking or borrowing-request endpoint. The booking page validates its form locally and clearly reports that it has not submitted a reservation. A future backend milestone must implement server-side booking validation, availability/conflict checks and authorization before reservations can be persisted. Frontend route protection is not a substitute for backend guards.

### Catalog milestone verification

The catalog milestone was built and checked locally:

- The production build completed successfully.
- The book catalog loaded records from the API.
- The genre list loaded and filtering returned the expected books.
- Searching by author returned matching titles.
- Sorting by title and author reordered the results.
- Selecting a book opened its detail page and displayed its catalog information.

