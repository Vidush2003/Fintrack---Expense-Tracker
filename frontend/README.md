# FinTrack Frontend

React + Vite + Tailwind CSS v4 web application for **FinTrack – Personal Finance Management System**.

## Tech Stack

- **React 19** + **Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router v7**
- **Axios** (centralized client with single-flight JWT refresh-token rotation)
- **Recharts** (monthly income vs. expense visualization)
- **Lucide React** (icons)

## Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:4000/api
```

## Running Locally

1. Start the backend API from the workspace root:
   ```powershell
   npm run dev -w server
   ```
2. Start the frontend dev server:
   ```powershell
   npm run dev -w frontend
   ```
3. Open `http://localhost:5173`.

## Production Build

```powershell
npm run build -w frontend
```

## Implemented Features

- **Authentication:** Register (with password confirmation), Login, password visibility toggle, persistent session restoration, single-flight refresh-token rotation, protected & public-only routes, Logout.
- **Dashboard (`/dashboard`):** Net balance hero, savings rate, cumulative income/expense totals, interactive month/year selector, Income vs. Expenses bar chart, category-wise expense breakdown, and recent activity ledger.
- **Transactions (`/transactions`, `/transactions/new`):** Unified income & expense ledger with search, type/month/category filters, sorting, creation form with ₹ → paise conversion, edit modal, and delete confirmation dialog.

## Excluded (Future Phases)

Budgets, budget alerts, savings goals, recurring transactions, OCR receipt scanning, AI recommendations, cash-flow forecasting, and payment gateways.
