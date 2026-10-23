# Coverly — Income Protection and Micro-Insurance Platform (Frontend)

> **MCA Final Project Demonstration**  
> Modern, responsive InsurTech frontend built for salaried professionals facing involuntary job loss, corporate downsizing, and company restructuring.

---

## 1. Project Overview

Coverly is a micro-insurance and income protection platform architecture designed to provide temporary salary continuity to private-sector salaried employees in India during involuntary layoffs or restructuring. 

The frontend interfaces with a Spring Boot microservices backend via a central **Spring Cloud API Gateway** (`http://localhost:8080`), with support for an **isolated fallback demo mode** whenever microservices are pending implementation or offline.

---

## 2. Technology Stack

- **Framework**: React 19 + Vite 8
- **Styling**: Tailwind CSS v4 + Custom InsurTech design tokens
- **Routing**: React Router v7 (`react-router-dom`)
- **HTTP Client**: Axios with central interceptors and connectivity health tracking
- **Icons**: Lucide React
- **Typography**: DM Sans, Manrope, Plus Jakarta Sans

---

## 3. Quick Start & Run Commands

### Prerequisites
- Node.js (v18+ or v20+)
- npm (v9+)

### Installation
From the project root:

```bash
# Standard installation
npm install --legacy-peer-deps
```

*(On Windows PowerShell, use `npm.cmd install --legacy-peer-deps`)*

### Start Development Server
```bash
npm run dev
```

The application runs locally at:  
👉 **`http://localhost:5173`**

### Build for Production
```bash
npm run build
```

---

## 4. Environment Variables

Create or edit `.env` in the project root:

```env
# Base URL for API Gateway entry point
VITE_API_BASE_URL=http://localhost:8080

# Demo fallback toggle when backend services are offline
VITE_ENABLE_DEMO_FALLBACK=true
```

---

## 5. Complete Page Catalog (16 Pages Implemented)

### Public Pages
1. **Landing Page (`/`)**: Platform overview, benefits of income protection, how it works, plan comparison preview, and calls to action.
2. **About the Platform (`/about`)**: MCA project objective, problem statement for salaried professionals, microservices architecture breakdown, and disclaimer.
3. **Premium Plan Overview (`/plans`)**: Detailed plan breakdown (Starter, Plus, Executive), comprehensive feature matrix, and FAQ accordion.
4. **Login Page (`/login`)**: Real authentication connected to Spring Boot User Service via `/api/v1/auth/login`, with a **One-Click Demo Login** button for instant evaluation.
5. **Registration Page (`/register`)**: Member registration connected to `/api/v1/auth/register` with client & server-side validation.

### Authenticated Dashboard Pages
1. **Overview Dashboard (`/dashboard`)**: Policy summary, guaranteed payout metric, monthly premium due, interactive visual coverage chart, recent claims, and upcoming auto-debit invoices.
2. **User Profile (`/dashboard/profile`)**: Member account details, verified corporate employment profile, role badges, and profile editing connected to `/api/v1/users/{id}`.
3. **Income & Eligibility (`/dashboard/eligibility`)**: Salaried eligibility checklist, simulated underwriting health score (88/100), and salary slip parsing sandbox.
4. **Premium Calculator (`/dashboard/calculator`)**: Dynamic interactive estimator with gross salary slider, sector risk factors, coverage duration (3, 6, 9 months), and calculation breakdown.
5. **Available Insurance Plans (`/dashboard/plans`)**: Grid of micro-insurance tiers with detailed features and an enrollment modal with nominee designation.
6. **My Policies (`/dashboard/policies`)**: Active policy certificates, certificate details view, coverage dates, nominee details, and simulated PDF certificate download.
7. **Submit a Claim (`/dashboard/submit-claim`)**: Step-by-step claim filing workflow (policy selection, job-loss date, restructuring reason, severance context, and document attachment).
8. **Claim History & Tracking (`/dashboard/claims`)**: Adjudication list with status filters (`Under Review`, `Approved`, `Submitted`) and a multi-step timeline modal (AI parsing, eligibility check, underwriter review, payout).
9. **Payment History (`/dashboard/payments`)**: Invoices, transaction references, AutoPay status, and a double-entry **Escrow Risk Pool Ledger** view.
10. **Notifications (`/dashboard/notifications`)**: Activity feed, unread status indicators, claim status updates, and mark-as-read functionality.
11. **Settings & Security (`/dashboard/settings`)**: Password change connected to `/api/v1/users/{id}/change-password`, API Gateway microservices health inspector, and logout.

---

## 6. Backend Integration & Pending Status

The frontend routes all API requests through the **API Gateway** (`http://localhost:8080`).

| Microservice | Gateway Port / Route | Frontend Integration Module | Status |
|---|---|---|---|
| **API Gateway** | `http://localhost:8080/` | `src/api/gatewayApi.js` | **Connected**: Routes requests and exposes `/gateway/status` & `/gateway/health` |
| **User & Policy Service** | `http://localhost:8081` (`/api/v1/auth/**`, `/api/v1/users/**`) | `src/api/authApi.js`, `src/api/userApi.js` | **Active**: Real JWT Login, Register, User Profile update, and Password change |
| **Policy Master & Quotes** | `http://localhost:8081` (`/api/v1/policies/**`) | `src/api/policyApi.js` | **Pending Backend**: Fallback to isolated mock policies & calculation formula |
| **Billing & Ledger Service** | `http://localhost:8082` (`/api/v1/billing/**`, `/api/v1/ledger/**`) | `src/api/billingApi.js` | **Pending Backend Controller**: Uses transparent mock ledger & invoices |
| **Claims & AI Service** | `http://localhost:8083` (`/api/v1/claims/**`) | `src/api/claimsApi.js` | **Pending Backend Controller**: Uses simulated intake and multi-step verification timeline |
| **Notification Service** | `http://localhost:8084` (`/api/v1/notifications/**`) | `src/api/notificationApi.js` | **Pending Backend Controller**: Uses mock activity notifications |

### Demo & Fallback Indicator
Whenever a backend endpoint is unreachable, timed out, or not yet implemented:
- A visible **Demo Environment Badge** is displayed in the navigation and top bar.
- Clicking the badge opens the **Microservices Status Inspector** displaying the real-time online/offline state of ports 8080–8084.
- Isolated mock data is sourced strictly from `src/data/mockData.js`.

---

## 7. Academic Prototype Notice

> **Disclaimer**: This software is an academic demonstration developed for an MCA project. All policy certificates, premiums, payouts, claims evaluations, and payments are simulated to demonstrate full-stack distributed systems concepts. No real legal insurance coverage, bank transactions, or financial liabilities are created.
