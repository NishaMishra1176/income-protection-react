# Coverly — Salaried Income Protection & Micro-Insurance Platform

> Modern, responsive InsurTech platform built with **React 19**, **Vite 8**, **Tailwind CSS v4**, and **React Router v7** to provide guaranteed salary continuity for corporate professionals facing involuntary job loss, layoffs, and organizational restructuring.

---

## 1. Product Overview

Coverly is a digital micro-insurance platform designed to solve the severance cliff for salaried knowledge workers in India. By pooling risk through algorithmic underwriting and parametric payout rules, members subscribe to affordable monthly micro-premiums (₹299–₹1,199/month) to receive up to **₹80,000/month** in guaranteed replacement income for up to 6 months during involuntary corporate restructuring.

The frontend interfaces with a Spring Boot distributed microservices mesh via a central **Spring Cloud API Gateway** (`http://localhost:8080`), with intelligent service discovery and offline fallback capabilities.

---

## 2. Technology Stack

- **Framework**: React 19 + Vite 8
- **Styling**: Tailwind CSS v4 + InsurTech design tokens (Navy `#0f172a`, Slate, Teal `#0d9488`, Emerald `#059669`)
- **Routing**: React Router v7 (`react-router-dom`)
- **HTTP Client**: Axios with central JWT interceptors, automatic port retry, and service health tracking
- **Icons**: Lucide React
- **Typography**: DM Sans, Manrope, Plus Jakarta Sans

---

## 3. Quick Start & Execution

### Prerequisites
- Node.js (v18+ or v20+)
- npm (v9+)

### Installation
From the project root:

```bash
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

## 5. Complete Page Catalog (16 Pages)

### Public Enterprise Pages
1. **Landing Page (`/`)**: Value proposition, salary continuity benefits, 3-step parametric protection workflow, plan comparison cards, and customer trust proof.
2. **About Coverly (`/about`)**: Company mission, structural analysis of career underinsurance in private employment, and deep-dive microservices engineering breakdown.
3. **Protection Plans (`/plans`)**: Detailed plan breakdown (Starter Shield, Plus Guard, Executive Safety), side-by-side feature comparison matrix, and FAQ accordion.
4. **Login Page (`/login`)**: High-trust split auth experience with password visibility toggle, remember-me support, live JWT authentication, and quick sandbox profiles.
5. **Registration Page (`/register`)**: Corporate member onboarding with work email verification, employment validation, and instant test prefill.

### Authenticated Member Dashboard
1. **Overview Dashboard (`/dashboard`)**: Policy health card, guaranteed monthly payout metric, living expenses vs insurance benefit chart, premium allocation breakdown, recent claims, and upcoming invoice schedules.
2. **User Profile (`/dashboard/profile`)**: Member account details, corporate employment credentials, role tags, and profile editing connected to `/api/v1/users/{id}`.
3. **Income & Eligibility (`/dashboard/eligibility`)**: Underwriting solvency score gauge (88/100), 5-point eligibility criteria, and salary slip OCR verification portal.
4. **Premium Calculator (`/dashboard/calculator`)**: Interactive gross salary slider, corporate sector risk weights, coverage duration (3, 6, 9 months), and transparent calculation breakdown.
5. **Available Plans (`/dashboard/plans`)**: Micro-insurance catalog with instant enrollment modal and nominee designation.
6. **My Policies (`/dashboard/policies`)**: Active policy certificates, coverage timelines, nominee information, and official certificate PDF download.
7. **Submit a Claim (`/dashboard/submit-claim`)**: Multi-step claim intake (policy selection, separation date, restructuring reason, severance context, and document attachment).
8. **Claim History & Tracking (`/dashboard/claims`)**: Real-time adjudication tracking with status filters and a 5-step verification timeline modal.
9. **Payment History & Ledger (`/dashboard/payments`)**: Premium invoices with downloadable receipts, and an auditable **Escrow Solvency Ledger** displaying double-entry credits and debits.
10. **Notifications (`/dashboard/notifications`)**: Activity feed, unread counters, claim milestones, and mark-as-read controls.
11. **Settings & Infrastructure (`/dashboard/settings`)**: Password security management and platform service telemetry.

---

## 6. Backend Integration

The frontend connects to the Spring Boot microservices through the **API Gateway** (`http://localhost:8080`) with automatic fallback to direct services:

| Service | Target Port / Gateway Route | Frontend Module | Status |
|---|---|---|---|
| **API Gateway** | `http://localhost:8080/` | `src/api/gatewayApi.js` | Edge routing, CORS, and `/gateway/health` |
| **User & Policy Service** | `http://localhost:8081` (`/api/v1/auth/**`, `/api/v1/users/**`) | `src/api/authApi.js`, `src/api/userApi.js` | Live JWT Login, Registration, Profile Updates, Password Change |
| **Policy Engine** | `http://localhost:8081` (`/api/v1/policies/**`) | `src/api/policyApi.js` | Policy catalog, quote calculation, certificate issuance |
| **Billing & Ledger** | `http://localhost:8082` (`/api/v1/billing/**`, `/api/v1/ledger/**`) | `src/api/billingApi.js` | Invoicing, AutoPay schedules, Escrow Solvency ledger |
| **Claims & OCR** | `http://localhost:8083` (`/api/v1/claims/**`) | `src/api/claimsApi.js` | Claim intake, document OCR verification, adjudication timeline |
| **Notification Broker** | `http://localhost:8084` (`/api/v1/notifications/**`) | `src/api/notificationApi.js` | Real-time event notifications & alerts |

---

## 7. Regulatory & Compliance Notice

Coverly parametric salary protection products are structured in compliance with standard micro-insurance guidelines. Capital reserves are segregated in regulated escrow pool accounts with daily reconciliation audits.
