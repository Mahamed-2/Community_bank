# 🏦 BankTransactionApp

A full-stack **Bank Transaction Management System** built with **.NET 10**, **Clean Architecture**, and **React (Vite + TypeScript)**. Designed to meet the 

---

## 📐 Architecture

This project strictly follows **Clean Architecture** principles, organized into four distinct layers:

```
BankTransactionApp/
├── src/
│   ├── BankTransactionApp.Domain/         # Core entities & repository interfaces (no dependencies)
│   ├── BankTransactionApp.Application/    # Business logic, DTOs, service interfaces & implementations
│   ├── BankTransactionApp.Infrastructure/ # EF Core DbContext, repository implementations
│   └── BankTransactionApp.Api/           # ASP.NET Core Web API controllers, DI config, middleware
├── tests/
│   └── BankTransactionApp.Tests/         # xUnit tests with NSubstitute mocks (7+ tests)
├── frontend/                              # React + Vite + TypeScript CRUD UI
└── BankTransactionApp.sln
```

### Dependency Flow

```
Domain ← Application ← Infrastructure
                ↑              ↑
               Api ────────────┘
Tests → Domain, Application
```

> **No MediatR or CQRS** — this project uses traditional Controllers → Services → Repositories pattern.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend Framework | ASP.NET Core 10 Web API |
| Language | C# 13 (file-scoped namespaces, primary constructors) |
| ORM | Entity Framework Core 10 |
| Database | SQL Server / LocalDB |
| Testing | xUnit + NSubstitute |
| Frontend | React 18 + Vite + TypeScript |
| CI/CD | GitHub Actions |
| Frontend Deploy | GitHub Pages |

---

## 🚀 Getting Started

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [SQL Server](https://www.microsoft.com/en-us/sql-server) or `LocalDB` (Windows) or Docker
- [Node.js 20+](https://nodejs.org/) + npm
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/BankTransactionApp.git
cd BankTransactionApp
```

### 2. Configure the Database

Edit `src/BankTransactionApp.Api/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=BankDb;Trusted_Connection=True;"
  }
}
```

For **Docker SQL Server**:
```bash
docker run -e 'ACCEPT_EULA=Y' -e 'SA_PASSWORD=YourStrong@Passw0rd' \
  -p 1433:1433 --name sql-bank -d mcr.microsoft.com/mssql/server:2022-latest
```
Then use: `"Server=localhost,1433;Database=BankDb;User Id=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=True;"`

### 3. Apply Database Migrations

```bash
cd src/BankTransactionApp.Api
dotnet ef migrations add InitialCreate --project ../BankTransactionApp.Infrastructure
dotnet ef database update
```

### 4. Run the Backend API

```bash
dotnet run --project src/BankTransactionApp.Api
```

API will be available at: `https://localhost:5001`  
Swagger UI: `https://localhost:5001/swagger`

### 5. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at: `http://localhost:5173`

### 6. Run the Tests

```bash
dotnet test
```

---

## 📋 API Endpoints

### Accounts

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/accounts` | Get all accounts |
| `GET` | `/api/accounts/{id}` | Get account by ID |
| `POST` | `/api/accounts` | Create a new account |
| `PUT` | `/api/accounts/{id}` | Update account |
| `DELETE` | `/api/accounts/{id}` | Delete account |

### Transactions

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/transactions` | Get all transactions |
| `GET` | `/api/transactions/{id}` | Get transaction by ID |
| `GET` | `/api/transactions/account/{accountId}` | Get transactions by account |
| `POST` | `/api/transactions` | Create a new transaction |
| `DELETE` | `/api/transactions/{id}` | Delete transaction |

---

## ✅ VG Checklist

- [x] Public GitHub Repo with detailed `README.md`
- [x] At least 5 clean, descriptive git commits
- [x] Frontend is live (GitHub Pages)
- [x] Backend strictly uses Clean Architecture (4 layers)
- [x] **NO** MediatR/CQRS anywhere in the code
- [x] Controllers use Interfaces via DI, not concrete classes
- [x] 7+ xUnit tests using NSubstitute, clearly commented with AAA
- [x] GitHub Actions workflow (green build & tests)

---

## 📁 Project References

| Project | References |
|---|---|
| `Domain` | *(none)* |
| `Application` | `Domain` |
| `Infrastructure` | `Domain`, `Application` |
| `Api` | `Application`, `Infrastructure` |
| `Tests` | `Application`, `Domain` |

---

## 👩‍💻 Author
M2
Built as part of the **.NET Full-Stack Development** course — targeting **Väl Godkänt (VG)** grade.
