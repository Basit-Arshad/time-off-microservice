
---

# TRD.md

```md
# Technical Requirement Document: Time-Off Microservice

## 1. Problem Statement

ReadyOn needs a backend microservice to manage employee time-off requests while keeping balances synchronized with an external Human Capital Management system.

The HCM system remains the source of truth for employment and time-off balance data. However, ReadyOn also needs to provide employees and managers with a fast and reliable interface for viewing balances, submitting requests, and approving or rejecting those requests.

The key challenge is balance integrity.

Example:

An employee has 10 available days. They request 2 days in ReadyOn. Before approving, the system must ensure the employee still has enough balance in HCM. This is important because HCM can be updated by other systems independently, such as yearly balance refreshes or work anniversary bonuses.

---

## 2. Goals

The goal is to build a backend microservice that can:

1. Store local time-off balances.
2. Sync balances from HCM.
3. Allow employees to create time-off requests.
4. Allow managers to approve or reject requests.
5. Validate balance before creating and approving requests.
6. Prevent invalid balance deductions.
7. Provide mock HCM endpoints for testing.
8. Provide automated tests to prevent regressions.

---

## 3. Non-Goals

This version does not include:

1. Authentication.
2. Authorization.
3. Real HCM HTTP integration.
4. Email notifications.
5. Production-grade distributed locking.
6. UI/frontend implementation.

These can be added in future iterations.

---

## 4. Core Assumptions

1. HCM is the source of truth.
2. ReadyOn stores a local synchronized balance copy.
3. Balances are maintained per employee and per location.
4. A time-off request starts as `PENDING`.
5. Balance is deducted only when a request is approved.
6. Rejected requests do not affect balance.
7. HCM may change balances independently.
8. Local balance may become stale.
9. The service should be defensive and not blindly trust local data.

---

## 5. System Design

### Main Components

```text
Employee / Manager
        ↓
Time-Off API
        ↓
Local SQLite Database
        ↓
Mock HCM Service