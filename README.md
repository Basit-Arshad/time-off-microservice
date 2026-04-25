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

The local database stores:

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

```text
Employee / Manager
        ↓
NestJS REST API
        ↓
Local SQLite Database
        ↓
Mock HCM Service
