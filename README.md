# Wise Remittance — NestJS Money Transfer Platform

A production-ready RESTful money remittance API inspired by [Wise](https://wise.com), built with **NestJS**, **TypeScript**, **PostgreSQL**, and **TypeORM**.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Quick Start](#quick-start)
3. [Default Accounts & Seed Data](#default-accounts--seed-data)
4. [Business Flows](#business-flows)
5. [API Reference](#api-reference)
6. [Request & Response Examples](#request--response-examples)
7. [Migration Commands](#migration-commands)
8. [Running Tests](#running-tests)
9. [Project Structure](#project-structure)

---

## Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Framework | NestJS 10               |
| Language  | TypeScript 5            |
| Database  | PostgreSQL 15           |
| ORM       | TypeORM 0.3             |
| Auth      | JWT (passport-jwt)      |
| Validation| class-validator         |
| Password  | bcrypt (12 salt rounds) |
| Testing   | Jest                    |

---

## Quick Start

### Option A — Docker (Recommended)

```bash
# 1. Start PostgreSQL + pgAdmin
docker-compose up -d

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env

# 4. Run all migrations (creates schema + seeds all data)
npm run migration:run

# 5. Start the dev server
npm run start:dev
```

- **API:** `http://localhost:3000/api/v1`
- **pgAdmin:** `http://localhost:5050` (admin@admin.com / admin)

### Option B — Manual PostgreSQL

```bash
psql -U postgres -c "CREATE DATABASE wise_remittance;"
npm install
cp .env.example .env   # edit DB credentials
npm run migration:run
npm run start:dev
```

---

## Default Accounts & Seed Data

> Change all passwords before deploying to any non-development environment.

### Users

| Role   | Email                         | Password      | KYC Level  |
|--------|-------------------------------|---------------|------------|
| Admin  | admin@wise-remittance.com     | Admin@123456  | Level 3 ✅ |
| Sender | sender@wise-remittance.com    | Sender@123456 | Level 1 ✅ |

The test sender has one pre-seeded beneficiary:

| Field          | Value           |
|----------------|-----------------|
| Full Name      | Bob Johnson     |
| Country        | Vietnam (VN)    |
| Bank           | Vietcombank     |
| Account Number | 0071001234567   |
| SWIFT          | BFTVVNVX        |

### Currencies (20 seeded)

USD, EUR, GBP, JPY, AUD, CAD, CHF, CNY, HKD, SGD, THB, VND, KRW, INR, MYR, PHP, IDR, NZD, SEK, NOK

### Transfer Fee Rules (seeded)

| From | To                       | Fee %  | Fixed (USD) |
|------|--------------------------|--------|-------------|
| USD  | EUR, GBP, CHF            | 0.50%  | $0.50       |
| USD  | VND, IDR, KRW            | 1.00%  | $0.00       |
| USD  | All other currencies     | 1.50%  | $0.00       |
| EUR  | USD, GBP, CHF, SEK, NOK  | 0.75%  | $0.00       |

---

## Business Flows

### 1. Registration & KYC Flow

```
POST /auth/register
  └─► Account created: kycLevel=0, kycApproved=false

POST /kyc/submit
  └─► ID documents saved, awaiting admin review

GET  /kyc/users             [Admin]
  └─► Admin sees pending queue

PUT  /kyc/users/:id/approve [Admin]
  └─► kycLevel=1, kycApproved=true ─► User can now transfer

PUT  /kyc/users/:id/reject  [Admin]
  └─► kycRejectionReason saved ─► User can resubmit
```

### 2. Money Transfer Flow

```
POST /transfers/quote           ← No side effects, get fee + rate preview
POST /transfers                 ← Creates transaction: status=DRAFT(0)
POST /transfers/:id/confirm     ← Sender locks in: status=PENDING(1)
PUT  /admin/transactions/:id/status { status: 2 }  ← Ops: PROCESSING
PUT  /admin/transactions/:id/status { status: 3 }  ← Ops: RECEIVED
PUT  /admin/transactions/:id/status { status: 4 }  ← Ops: FINISHED
                                     └─► KYC level auto-evaluated async
```

**Fee formula:**
```
feeAmount    = (sendAmount × feePercent / 100) + fixedFeeUsd
exchangeRate = sendCurrency.rateToUsd / receiveCurrency.rateToUsd
receiveAmount = (sendAmount - feeAmount) × exchangeRate
```

### 3. KYC Auto-Upgrade (runs after every FINISHED transaction)

| Priority | Condition                                        | New Level |
|----------|--------------------------------------------------|-----------|
| 1st      | Any single finished transaction > $10,000 USD    | Level 3   |
| 2nd      | Total finished within last 48h > $10,000 USD     | Level 2   |
| —        | Neither met                                      | No change |

KYC level only ever increases, never decreases.

### 4. Transaction Status State Machine

```
DRAFT(0) ──confirm──► PENDING(1) ──ops──► PROCESSING(2) ──ops──► RECEIVED(3) ──ops──► FINISHED(4)
    │                     │                                                                 ↑
  cancel                fail                                                         KYC upgrade
    └──────────────────────────────────────────────► FAILED(5)
```

| Status     | Int | Triggered By              |
|------------|-----|---------------------------|
| DRAFT      | 0   | System (on creation)      |
| PENDING    | 1   | Sender (confirm)          |
| PROCESSING | 2   | Admin                     |
| RECEIVED   | 3   | Admin                     |
| FINISHED   | 4   | Admin                     |
| FAILED     | 5   | Sender (cancel) or Admin  |

---

## API Reference

**Base URL:** `http://localhost:3000/api/v1`

**Auth header:** `Authorization: Bearer <JWT_TOKEN>`

**Response envelope:**
```json
{ "success": true, "statusCode": 200, "data": {}, "timestamp": "..." }
```

---

### Auth Endpoints

| Method | Endpoint              | Auth   | Description                       |
|--------|-----------------------|--------|-----------------------------------|
| POST   | /auth/register        | Public | Register sender with KYC info     |
| POST   | /auth/login           | Public | Login, returns JWT token          |
| GET    | /auth/profile         | Bearer | Get current user profile          |
| PUT    | /auth/profile         | Bearer | Update profile & KYC fields       |
| POST   | /auth/change-password | Bearer | Change password                   |

---

### KYC Endpoints

| Method | Endpoint                | Auth  | Description                      |
|--------|-------------------------|-------|----------------------------------|
| GET    | /kyc/status             | Bearer| Get own KYC level & status       |
| POST   | /kyc/submit             | Bearer| Submit KYC documents             |
| GET    | /kyc/users              | Admin | List users pending KYC approval  |
| PUT    | /kyc/users/:id/approve  | Admin | Approve KYC → Level 1            |
| PUT    | /kyc/users/:id/reject   | Admin | Reject KYC with reason           |

---

### Beneficiaries Endpoints

| Method | Endpoint           | Auth          | Description                 |
|--------|--------------------|---------------|-----------------------------|
| GET    | /beneficiaries     | Bearer KYC L1 | List all beneficiaries      |
| POST   | /beneficiaries     | Bearer KYC L1 | Add new beneficiary         |
| GET    | /beneficiaries/:id | Bearer KYC L1 | Get beneficiary by ID       |
| PUT    | /beneficiaries/:id | Bearer KYC L1 | Update beneficiary          |
| DELETE | /beneficiaries/:id | Bearer KYC L1 | Soft-delete beneficiary     |

---

### Currencies Endpoints

| Method | Endpoint          | Auth   | Description                    |
|--------|-------------------|--------|--------------------------------|
| GET    | /currencies       | Public | List all active currencies     |
| GET    | /currencies/:code | Public | Get currency by code (e.g. USD)|
| GET    | /currencies/rates | Bearer | All exchange rates vs USD      |
| POST   | /currencies       | Admin  | Add new currency               |
| PUT    | /currencies/:code | Admin  | Update currency rate or name   |

---

### Transfers Endpoints

| Method | Endpoint                | Auth          | Description                      |
|--------|-------------------------|---------------|----------------------------------|
| POST   | /transfers/quote        | Bearer        | Calculate receive amount & fee   |
| POST   | /transfers              | Bearer KYC L1 | Create transfer (DRAFT)          |
| GET    | /transfers/:id          | Bearer KYC L1 | Get transfer detail & status     |
| POST   | /transfers/:id/confirm  | Bearer KYC L1 | Confirm DRAFT → PENDING          |
| POST   | /transfers/:id/cancel   | Bearer KYC L1 | Cancel DRAFT or PENDING          |

---

### Transactions Endpoints

| Method | Endpoint                     | Auth   | Description                      |
|--------|------------------------------|--------|----------------------------------|
| GET    | /transactions                | Bearer | Paginated history (current user) |
| GET    | /transactions/:id            | Bearer | Get transaction by ID            |
| GET    | /transactions/reference/:ref | Bearer | Look up by reference code        |

Query params: `page` (default 1), `limit` (default 20, max 100), `status` (0–5)

---

### Admin Endpoints

| Method | Endpoint                       | Auth  | Description                   |
|--------|--------------------------------|-------|-------------------------------|
| GET    | /admin/transactions            | Admin | All transactions (filterable) |
| GET    | /admin/transactions/:id        | Admin | Transaction + sender info     |
| PUT    | /admin/transactions/:id/status | Admin | Advance transaction status    |
| GET    | /admin/fees                    | Admin | List all fee rules            |
| POST   | /admin/fees                    | Admin | Create fee rule               |
| PUT    | /admin/fees/:id                | Admin | Update fee rule               |
| GET    | /admin/users                   | Admin | List all senders              |

---

## Request & Response Examples

### POST /auth/register
```json
// Request
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "1990-05-15",
  "nationality": "US",
  "address": "123 Main St, New York, NY 10001",
  "phoneNumber": "+1-555-0123",
  "idDocumentType": "PASSPORT",
  "idDocumentNumber": "A12345678"
}

// Response 201
{
  "success": true,
  "statusCode": 201,
  "data": {
    "user": {
      "id": "uuid-...",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "kycLevel": 0,
      "kycApproved": false,
      "role": "sender"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiJ9..."
  }
}
```

### POST /auth/login
```json
// Request
{ "email": "sender@wise-remittance.com", "password": "Sender@123456" }

// Response 200
{
  "success": true,
  "statusCode": 200,
  "data": {
    "user": { "id": "uuid-...", "email": "sender@wise-remittance.com", "role": "sender", "kycLevel": 1 },
    "accessToken": "eyJhbGciOiJIUzI1NiJ9..."
  }
}
```

### POST /kyc/submit
```json
// Request
{
  "idDocumentType": "PASSPORT",
  "idDocumentNumber": "B98765432",
  "idDocumentUrl": "https://storage.example.com/docs/passport.jpg"
}

// Response 200
{
  "success": true,
  "statusCode": 200,
  "data": { "id": "uuid-...", "kycLevel": 0, "kycApproved": false, "idDocumentType": "PASSPORT" }
}
```

### PUT /kyc/users/:id/approve
```json
// Response 200
{
  "success": true,
  "statusCode": 200,
  "data": { "id": "uuid-...", "kycLevel": 1, "kycApproved": true, "kycRejectionReason": null }
}
```

### PUT /kyc/users/:id/reject
```json
// Request
{ "reason": "Document image is blurry. Please resubmit a clear photo." }

// Response 200
{
  "success": true,
  "statusCode": 200,
  "data": { "id": "uuid-...", "kycApproved": false, "kycRejectionReason": "Document image is blurry..." }
}
```

### POST /beneficiaries
```json
// Request
{
  "fullName": "Nguyen Van An",
  "country": "VN",
  "bankName": "Techcombank",
  "accountNumber": "19034512345678",
  "swiftCode": "VTCBVNVX",
  "relationship": "Family"
}

// Response 201
{
  "success": true,
  "statusCode": 201,
  "data": {
    "id": "uuid-...",
    "userId": "uuid-...",
    "fullName": "Nguyen Van An",
    "country": "VN",
    "bankName": "Techcombank",
    "accountNumber": "19034512345678",
    "isActive": true
  }
}
```

### POST /transfers/quote
```json
// Request
{ "sendCurrencyCode": "USD", "receiveCurrencyCode": "VND", "sendAmount": 500.00 }

// Response 200
{
  "success": true,
  "statusCode": 200,
  "data": {
    "sendCurrencyCode": "USD",
    "receiveCurrencyCode": "VND",
    "sendAmount": 500.00,
    "feeAmount": 7.50,
    "receiveAmount": 12228975.00,
    "exchangeRate": 24837.000000,
    "feePercent": 1.5,
    "fixedFeeUsd": 0,
    "rateValidUntil": "2026-04-13T10:30:00.000Z"
  }
}
```

### POST /transfers
```json
// Request
{
  "sendCurrencyCode": "USD",
  "receiveCurrencyCode": "VND",
  "sendAmount": 500.00,
  "beneficiaryId": "uuid-of-beneficiary",
  "purposeOfTransfer": "Family support",
  "senderNote": "Monthly allowance"
}

// Response 201
{
  "success": true,
  "statusCode": 201,
  "data": {
    "id": "uuid-...",
    "referenceCode": "WR-LQ3K2X-AB12C",
    "status": 0,
    "sendAmount": 500.00,
    "feeAmount": 7.50,
    "receiveAmount": 12228975.00,
    "exchangeRate": 24837.000000,
    "purposeOfTransfer": "Family support",
    "createdAt": "2026-04-13T10:00:00.000Z"
  }
}
```

### POST /transfers/:id/confirm
```json
// Response 200
{
  "success": true,
  "statusCode": 200,
  "data": { "id": "uuid-...", "referenceCode": "WR-LQ3K2X-AB12C", "status": 1 }
}
```

### PUT /admin/transactions/:id/status
```json
// Advance to PROCESSING
{ "status": 2 }

// Fail a transaction
{ "status": 5, "failureReason": "Compliance check failed — sanctions list match" }

// Response 200
{
  "success": true,
  "statusCode": 200,
  "data": { "id": "uuid-...", "status": 2, "referenceCode": "WR-LQ3K2X-AB12C" }
}
```

### GET /transactions?page=1&limit=10&status=4
```json
// Response 200
{
  "success": true,
  "statusCode": 200,
  "data": {
    "data": [
      {
        "id": "uuid-...",
        "referenceCode": "WR-LQ3K2X-AB12C",
        "status": 4,
        "sendAmount": 500.00,
        "receiveAmount": 12228975.00,
        "feeAmount": 7.50,
        "purposeOfTransfer": "Family support",
        "sendCurrency": { "code": "USD", "symbol": "$" },
        "receiveCurrency": { "code": "VND", "symbol": "₫" },
        "beneficiary": { "fullName": "Bob Johnson", "bankName": "Vietcombank" },
        "createdAt": "2026-04-13T10:00:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 10
  }
}
```

### POST /admin/fees
```json
// Request
{
  "fromCurrencyCode": "USD",
  "toCurrencyCode": "JPY",
  "feePercent": 0.75,
  "fixedFeeUsd": 0.50
}

// Response 201
{
  "success": true,
  "statusCode": 201,
  "data": {
    "id": "uuid-...",
    "feePercent": 0.75,
    "fixedFeeUsd": 0.50,
    "isActive": true
  }
}
```

---

## Migration Commands

```bash
# Run all pending migrations (first-time setup)
npm run migration:run

# Check migration status
npm run migration:show

# Revert the last migration
npm run migration:revert

# Generate a migration after changing an entity
npm run migration:generate -- src/migrations/AddColumnToUsers
```

**Migration run order:**
```
1. CreateUsersTable
2. CreateCurrenciesTable
3. CreateBeneficiariesTable
4. CreateTransactionsTable
5. SeedDefaultCurrencies       ← 20 currencies
6. SeedDefaultTransferFees     ← fee rules (USD + EUR corridors)
7. SeedAdminUser               ← admin@wise-remittance.com
8. SeedTestSenderUser          ← sender@wise-remittance.com + beneficiary
```

---

## Running Tests

```bash
# Run all tests
npm test

# With coverage report (target: ≥90% on changed files)
npm run test:cov

# Watch mode
npm run test:watch

# Single spec file
npx jest src/modules/transfers/transfers.service.spec.ts
```

**Test coverage matrix:**

| Module        | Service Spec | Controller Spec |
|---------------|:---:|:---:|
| auth          | ✅  | ✅  |
| users         | ✅  | —   |
| kyc           | ✅  | ✅  |
| beneficiaries | ✅  | ✅  |
| currencies    | ✅  | ✅  |
| transfers     | ✅  | ✅  |
| transactions  | ✅  | ✅  |
| admin         | ✅  | ✅  |

---

## Project Structure

```
src/
├── main.ts                             # Bootstrap, global pipes & filters
├── app.module.ts                       # Root module, middleware
├── config/
│   ├── database.config.ts              # TypeORM factory (synchronize: false)
│   └── data-source.ts                  # CLI datasource for migrations
├── common/
│   ├── entities/base.entity.ts         # id, createdAt, updatedAt
│   ├── decorators/
│   │   ├── current-user.decorator.ts   # @CurrentUser()
│   │   ├── roles.decorator.ts          # @Roles(UserRole.ADMIN)
│   │   └── kyc-level.decorator.ts      # @RequiredKycLevel(KycLevel.LEVEL_1)
│   ├── guards/
│   │   ├── jwt-auth.guard.ts           # Validates JWT Bearer token
│   │   ├── roles.guard.ts              # Enforces @Roles() metadata
│   │   └── kyc.guard.ts               # Enforces @RequiredKycLevel() metadata
│   ├── filters/http-exception.filter.ts
│   ├── interceptors/transform.interceptor.ts
│   └── middlewares/logging.middleware.ts
├── modules/
│   ├── auth/                           # Register, login, JWT strategy
│   ├── users/                          # User entity, service
│   ├── kyc/                            # KYC submit / approve / reject
│   ├── beneficiaries/                  # Receiver CRUD
│   ├── currencies/                     # Currencies, rates, fee rules
│   ├── transfers/                      # Quote, create, confirm, cancel
│   ├── transactions/                   # History, lookup by reference
│   └── admin/                          # Status ops, fee management, user list
└── migrations/                         # 8 numbered TypeORM migration files
```
