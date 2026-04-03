# Doctor License Management

A full-stack Doctor License Management module for a Medical SaaS platform, built with .NET 8 Clean Architecture backend and Next.js 14 App Router frontend.

---

## Tech Stack

| Layer        | Technology                                        |
|--------------|---------------------------------------------------|
| Backend      | .NET 8 Web API, Clean Architecture                |
| Frontend     | Next.js 14 (App Router), Tailwind CSS, TypeScript |
| Database     | SQL Server                                        |
| ORM          | Entity Framework Core 8                           |
| Micro-ORM    | Dapper (stored procedure calls)                   |
| Validation   | FluentValidation                                  |
| API Docs     | Swagger / OpenAPI                                 |

---

## Project Structure

```
doctor-license-management/
├── database/
│   ├── 01_create_table.sql          # Doctors table + indexes
│   └── 02_stored_procedures.sql     # sp_GetDoctors + sp_GetExpiredDoctors
├── backend/
│   ├── DoctorLicense.Domain/        # Entities, Enums, Interfaces, Common
│   ├── DoctorLicense.Application/   # DTOs, Services, Validators, Mappings
│   ├── DoctorLicense.Infrastructure/# EF DbContext, Dapper Repo, DI
│   ├── DoctorLicense.API/           # Controllers, Middleware, Program.cs
│   └── DoctorLicense.sln
└── frontend/
    ├── app/                         # Next.js App Router pages
    ├── components/                  # Reusable UI components
    ├── lib/                         # API client, utils, constants
    └── types/                       # TypeScript interfaces
```

---

## Database Setup

1. Open SQL Server Management Studio or Azure Data Studio
2. Run scripts **in order**:

```sql
-- Step 1: Create database and table
database/01_create_table.sql

-- Step 2: Create stored procedures
database/02_stored_procedures.sql
```

The scripts are idempotent — safe to run multiple times.

---

## Backend Setup

### Prerequisites
- .NET 8 SDK
- SQL Server (local or Docker)

### Steps

```bash
cd backend

# Restore NuGet packages
dotnet restore DoctorLicense.sln

# Update connection string if needed
# Edit: DoctorLicense.API/appsettings.Development.json
# Default: Server=localhost;Database=DoctorLicenseDB;Trusted_Connection=True;TrustServerCertificate=True;

# Run the API
dotnet run --project DoctorLicense.API

# API available at:  http://localhost:5000
# Swagger UI at:     http://localhost:5000/swagger
```

---

## Frontend Setup

### Prerequisites
- Node.js 18+
- npm

### Steps

```bash
cd frontend

# Install dependencies
npm install

# Configure API URL (already set in .env.local)
# NEXT_PUBLIC_API_URL=http://localhost:5000

# Start development server
npm run dev

# App available at: http://localhost:3000
```

---

## API Endpoints

| Method | Endpoint                     | Description                             |
|--------|------------------------------|-----------------------------------------|
| GET    | /api/doctors                 | List doctors (via stored procedure)     |
| GET    | /api/doctors/{id}            | Get single doctor by ID                 |
| POST   | /api/doctors                 | Create a new doctor                     |
| PUT    | /api/doctors/{id}            | Update an existing doctor               |
| PATCH  | /api/doctors/{id}/status     | Update doctor status only               |
| DELETE | /api/doctors/{id}            | Soft-delete a doctor                    |

### Query Parameters for GET /api/doctors

| Parameter  | Type   | Description                                  |
|------------|--------|----------------------------------------------|
| search     | string | Filter by full name or license number        |
| status     | enum   | Filter by Active / Expired / Suspended       |
| pageNumber | int    | Page number (default: 1)                     |
| pageSize   | int    | Items per page (default: 20, max: 100)       |

---

## How the Expiry Logic Works

Expiry is enforced at **two layers**:

1. **Domain layer** (`Doctor.ComputeStatus`): Every write operation (create, update, updateStatus) calls this static method. If the license expiry date is before today and the status is not Suspended, the status is forced to Expired — making it impossible to save a stale Active record.

2. **SQL layer** (`sp_GetDoctors` CASE expression): The read path also computes the effective status on the fly using `LicenseExpiryDate < GETUTCDATE()`. This means even if a doctor was Active yesterday and their license expired overnight, they will appear as Expired in the listing immediately — no batch job needed.

Suspended status is terminal: it cannot be overridden by expiry logic.

---

## How Soft Delete Works

- `DELETE /api/doctors/{id}` sets `IsDeleted = true` on the row — no physical removal.
- EF Core global query filter `HasQueryFilter(d => !d.IsDeleted)` ensures deleted records are invisible to all EF queries automatically.
- The stored procedure filters `WHERE IsDeleted = 0`.
- The unique index on `LicenseNumber` is a **filtered index** (`WHERE IsDeleted = 0`), so a license number from a soft-deleted record can be reused by a new doctor.

---

## Why Stored Procedure for Listing

- Required by the assignment specification.
- Centralises expiry logic, search, filter, and pagination in one SQL query.
- Uses `COUNT(*) OVER()` window function for total count without a second query.
- Dapper handles the lightweight mapping; EF Core handles all writes with change tracking.

---

## Assumptions

- No authentication is in scope for this assignment.
- UTC is used throughout for all date/time values.
- Suspended status must be set manually via the Update Status endpoint.
- License numbers are normalised to uppercase before storage and comparison.

---

## Design Decisions

- **Dapper for reads, EF Core for writes**: Clean separation — Dapper excels at stored procedure integration; EF Core handles entity lifecycle and change tracking.
- **`DateOnly` for `LicenseExpiryDate`**: Avoids timezone ambiguity that `DateTime` introduces for a date-only field.
- **`Result<T>` wrapper**: Avoids exception-based flow for expected business failures, keeping HTTP status mapping clean and explicit in the controller.
- **FluentValidation**: Separates validation from business logic; validators are injected and easily testable.
- **No CQRS/MediatR**: The service layer is sufficient for this scope. Adding MediatR would add indirection without benefit at this size.

---

## Future Improvements

- JWT authentication and role-based access control
- Audit trail / changelog table for status changes
- Email notifications when licenses approach expiry (e.g., 30-day warning)
- Bulk CSV import of doctors
- Export to PDF/Excel
- Unit tests with xUnit + Moq
- Integration tests with TestContainers
- EF Core migrations for schema management
