# RivQEMS Backend (Express + MongoDB + Paystack)

A production-ready backend for RivQEMS with:
- HOD sign-up and module-scoped sign-in (one module at a time)
- School onboarding via HOD-generated magic link
- School sign-in
- Paystack payments (initialize, webhook, verify)
- Payment-gated endpoints for Attestation & Placement submissions
- Departments & Modules seeding

## Quick Start

```bash
# 1) clone/extract this folder
cp .env.example .env  # and fill in values
npm install
npm run seed          # seeds departments/modules
npm run dev           # starts server at http://localhost:4000
```

## Key Endpoints

### Auth
- `POST /api/auth/hod/signup` { email, password, name, department }
- `POST /api/auth/hod/signin` { email, password, moduleKey } → Bearer token (HOD scoped to module)
- `POST /api/auth/hod/create-school-link` (HOD token) { schoolName, schoolCode, scopes: ["ATTESTATION","PLACEMENT"], expiresInMinutes }
- `POST /api/auth/school/accept/:token` { email, password } → Bearer token (SCHOOL)
- `POST /api/auth/school/signin` { email, password } → Bearer token (SCHOOL)

### Payments (Paystack)
- `POST /api/payments/init` { schoolCode, service: "ATTESTATION" | "PLACEMENT", amount (kobo), email } → authorization_url
- `POST /api/payments/webhook` (Paystack calls this)
- `GET  /api/payments/verify/:reference`

### School Services (protected + payment-gated)
- `POST /api/school/attestation/submit` { data: {...} }
- `POST /api/school/placement/submit` { data: {...} }

### Meta
- `GET /api/meta/departments`
- `GET /api/meta/modules/:departmentName`

## Notes
- HOD module-only access is enforced by issuing a JWT with `{ scope: { moduleId, moduleKey } }` and recording a single active session in `HODSession` (you can also enforce by checking active session on requests to that module's routes).
- Schools must pay for each service; `requirePaymentFor()` middleware blocks access until a successful payment exists.
- For production, set `BASE_URL` used to generate school links and configure the Paystack webhook URL to `/api/payments/webhook`.


## Module Endpoints (HOD, module-scoped JWT required)

- `POST /api/hod/exam-screening` CRUD
- `POST /api/hod/waec-exam-monitoring` CRUD
- `POST /api/hod/neco-exam-monitoring` CRUD
- `POST /api/hod/school-infrastructure-analysis` CRUD
- `POST /api/hod/publication` CRUD
- `POST /api/hod/academic-resources` CRUD
- `POST /api/hod/store` CRUD
- `POST /api/hod/book-fair` CRUD
- `POST /api/hod/quality` CRUD
- `POST /api/hod/bece-documentation` CRUD
- `POST /api/hod/bece-monitoring` CRUD
- `POST /api/hod/bece-report` CRUD
- `POST /api/hod/teacher-info` CRUD
- `POST /api/hod/student-info` CRUD
- `POST /api/hod/bece-exam-monitoring` CRUD

Each route supports:
- `POST /` create `{ data: {...} }`
- `GET /` list
- `GET /:id` get
- `PUT /:id` update `{ data: {...} }`
- `DELETE /:id` delete

## School Upload Endpoints
- `POST /api/school/teacher-info`
- `POST /api/school/student-info`
(plus GET/PUT/DELETE their own entries if needed)

> Note: Attestation and Placement remain payment-gated.
