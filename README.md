# 🕒 Time-Off Microservice

<p align="center">
  <b>NestJS + SQLite backend microservice for managing employee time-off requests</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-Backend-green" />
  <img src="https://img.shields.io/badge/NestJS-Framework-red" />
  <img src="https://img.shields.io/badge/TypeScript-Language-blue" />
  <img src="https://img.shields.io/badge/SQLite-Database-lightgrey" />
  <img src="https://img.shields.io/badge/Tests-7%20Passing-brightgreen" />
</p>

---

## 📌 Overview

This project is a **NestJS + SQLite backend microservice** for managing employee time-off requests while maintaining balance integrity with an external **Human Capital Management system**.

The HCM system is treated as the **source of truth**.

The local SQLite database stores application data during runtime, including:

- Cached employee balances
- Time-off requests
- Request statuses
- Manager rejection comments

---

## 🧰 Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| NestJS | Backend framework |
| TypeScript | Programming language |
| SQLite | Local database |
| TypeORM | ORM |
| Jest | Testing |
| Supertest | E2E API testing |

---

## ✅ Key Features

- Sync balances from mock HCM
- View employee/location balances
- Create time-off requests
- Approve requests
- Reject requests with manager comments
- Prevent duplicate approvals
- Validate insufficient balance scenarios
- Mock HCM realtime and batch endpoints
- E2E test coverage

---

## 🏗️ Architecture Summary

Employee / Manager
        ↓
NestJS REST API
        ↓
Local SQLite Database
        ↓
Mock HCM Service

Important design decision:

HCM is the source of truth.  
Local SQLite balance is a synchronized cache.

The service checks both local balance and HCM balance before creating a request. During approval, balance is deducted from HCM first, then the local balance is updated.

All API routes are prefixed with `/api`.

---

## 📁 Project Structure

src/
  app.module.ts
  main.ts

  balances/
    balance.entity.ts
    balances.controller.ts
    balances.module.ts
    balances.service.ts

  common/
    enums/
      request-status.enum.ts

  hcm/
    hcm.module.ts
    hcm.service.ts
    hcm-mock.controller.ts

  time-off/
    dto/
      create-time-off-request.dto.ts
    time-off-request.entity.ts
    time-off.controller.ts
    time-off.module.ts
    time-off.service.ts

test/
  app.e2e-spec.ts
  jest-e2e.json

README.md
TRD.md
package.json

---

## ⚙️ Installation

npm install

---

## 🚀 Run Application

npm run start:dev

Application URL:

http://localhost:3000

API base URL:

http://localhost:3000/api

---

## 🧪 Postman API Testing Steps

### 1. Sync balances from mock HCM

POST http://localhost:3000/api/balances/sync-from-hcm

Body:

none

Expected result:

{
  "message": "Balances synced from HCM"
}

---

### 2. Get all balances

GET http://localhost:3000/api/balances

Expected result:

[
  {
    "id": 1,
    "employeeId": "EMP001",
    "locationId": "LOC001",
    "availableDays": 10
  },
  {
    "id": 2,
    "employeeId": "EMP002",
    "locationId": "LOC001",
    "availableDays": 5
  }
]

---

### 3. Create a time-off request

POST http://localhost:3000/api/time-off

Body:

{
  "employeeId": "EMP001",
  "locationId": "LOC001",
  "requestedDays": 2
}

Expected result:

{
  "employeeId": "EMP001",
  "locationId": "LOC001",
  "requestedDays": 2,
  "status": "PENDING"
}

Save the returned `id`.

---

### 4. Approve a request

Replace `{id}` with the actual request id.

POST http://localhost:3000/api/time-off/{id}/approve

Body:

none

Expected result:

{
  "status": "APPROVED"
}

---

### 5. Check updated balance

GET http://localhost:3000/api/balances/EMP001/LOC001

If 2 days were approved from an initial balance of 10, expected result:

{
  "employeeId": "EMP001",
  "locationId": "LOC001",
  "availableDays": 8
}

---

### 6. Reject a request

Create another request first, then reject it.

POST http://localhost:3000/api/time-off/{id}/reject

Body:

{
  "managerComment": "Not enough team coverage"
}

Expected result:

{
  "status": "REJECTED",
  "managerComment": "Not enough team coverage"
}

---

## 🔁 Mock HCM Endpoints

### Get HCM balance

GET http://localhost:3000/api/hcm/mock/balance/EMP001/LOC001

---

### Update HCM balance

POST http://localhost:3000/api/hcm/mock/balance

Body:

{
  "employeeId": "EMP001",
  "locationId": "LOC001",
  "availableDays": 15
}

---

### Get HCM batch data

POST http://localhost:3000/api/hcm/mock/batch-sync

---

## ✅ Automated Testing

Run E2E tests:

npm run test:e2e

Run E2E tests with coverage:

npm run test:e2e:cov

Current test suite covers:

- Successful time-off request creation
- Invalid request body validation
- Request approval and balance deduction
- Insufficient balance handling
- Duplicate approval prevention
- Request rejection flow
- Invalid employee/location handling

Current result:

7 E2E tests passing  
83%+ statement coverage

---

## 📌 Business Rules

1. HCM is the source of truth.
2. Local balance is a synchronized cache.
3. Request creation checks both local balance and HCM balance.
4. Approval deducts from HCM first.
5. Local balance is updated only after HCM deduction succeeds.
6. Only `PENDING` requests can be approved or rejected.
7. Approved or rejected requests cannot be processed again.

---

## 🛡️ Validation

The application uses NestJS `ValidationPipe` with:

whitelist: true  
forbidNonWhitelisted: true  
transform: true

This rejects:

- Empty employee id
- Empty location id
- Negative requested days
- Extra unexpected fields
- Invalid request body formats

---

## ⚠️ Known Limitations

This is a take-home assessment implementation, not a full production deployment.

Current limitations:

- Mock HCM is in-memory.
- No real external HCM HTTP client.
- No authentication or authorization.
- No manager role enforcement.
- No distributed lock for concurrent approvals.
- SQLite is used for simplicity.
- No audit log table.
- No Swagger/OpenAPI documentation.

---

## 🚀 Future Improvements

- Add authentication and role-based authorization
- Add real HCM HTTP integration
- Add database transactions for approval flow
- Add optimistic locking for concurrent approvals
- Add audit logs
- Add retry and timeout handling for HCM calls
- Add Swagger/OpenAPI documentation
- Add Docker support
- Add CI pipeline for automated tests

---

## 🧹 Cleanup Before Submission

Do not include generated or heavy files in the ZIP.

Remove:

node_modules/  
dist/  
coverage/  
coverage-e2e/  
timeoff.sqlite

Final ZIP should include:

src/  
test/  
README.md  
TRD.md  
package.json  
package-lock.json  
tsconfig.json  
tsconfig.build.json  
nest-cli.json  
eslint.config.mjs  
.gitignore  
.prettierrc

---

## ⚡ Quick Start for New Developers

npm install  
npm run start:dev

Then test:

npm run test:e2e:cov
