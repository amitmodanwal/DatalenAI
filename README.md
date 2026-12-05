# DataLens AI — SaaS Platform

> **"Intelligence when you need it. Not a byte left behind."**

DataLens AI is a modern, privacy-first AI-powered data analysis platform designed for college students, research scholars, and small businesses. It bridges the gap between raw datasets and meaningful understanding through automated data quality audits, interactive statistical visualizations, Google Gemini reasoning, and publication-ready PDF reports.

---

## 🌟 Key Highlights

- **Privacy by Design**: Ephemeral in-memory processing aligned with NIST Privacy Framework. Datasets are parsed purely for analysis and can be immediately purged via one-touch "Clear Session Now".
- **Real-Time Data Quality Audit**: Computes exact row/column counts, missing cell percentages, duplicate rows, detected data types, and potential outliers using standard 1.5× IQR thresholds.
- **Dynamic Recharts Studio**: Interactive bar charts, histograms, lines, scatter plots with Pearson correlation coefficients, and pie charts.
- **Safe Data Cleaning Engine**: Impute missing values (mean, median, mode, constant), drop duplicate rows, remove redundant columns, and preview transformations with a before/after diff prior to applying changes.
- **Gemini AI Reasoning Layer**: Converts complex numerical matrices into plain-English summaries, discovered trends, and actionable recommendations without hallucinating numbers.
- **Publication-Ready PDF Reports**: High-resolution branded reports generated via ReportLab with executive KPIs, schema audits, descriptive statistical tables, and methodological limitation disclaimers.
- **Razorpay Subscription Flow**: Free (₹0), Student (₹99/month), and Pro (₹299/month) plans with backend cryptographic HMAC-SHA256 signature verification.

---

## 👥 Founding Team & Roles (Startup Execution Blueprint)

- **Aditya Shah** — *CEO / Business Development* (Strategy, Sales, University & Enterprise Partnerships)
- **Vansh Agrawal** — *CTO / Backend* (Python, FastAPI, Gemini AI Integration & Security)
- **Amit Modanwal** — *Product & Frontend Lead* (UI/UX Systems, Recharts Engine, Interactive Dashboard)
- **Jatin** — *Marketing & Operations* (Growth, Student Community Outreach, Customer Support)

*Supported by the UP Startup Policy 2026 framework (Eligible for ₹20,000 monthly allowance, ₹10 Lakh prototype grant, and ₹15 Lakh seed support).*

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Recharts, Framer Motion, Lucide Icons
- **Backend**: Python 3.14 / 3.11, FastAPI, Pandas, NumPy, Pydantic v2, ReportLab, PyJWT, passlib/bcrypt
- **Database**: SQLite (local zero-configuration) / PostgreSQL (production configurable via `DATABASE_URL`)
- **AI Engine**: Google Gemini API (`gemini-2.5-flash` / Google GenAI SDK)
- **Payment Gateway**: Razorpay (HMAC-SHA256 signature validation)

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18+) & npm
- Python (v3.10+)

### 2. Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
pip install email-validator

# Run tests
PYTHONPATH=. pytest tests/test_api.py

# Launch FastAPI Server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
Swagger API docs available at: `http://localhost:8000/api/docs`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run build
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🔑 Demo Accounts (Pre-Seeded)

| Role | Email | Password | Included Privileges |
| :--- | :--- | :--- | :--- |
| **Admin Lead** | `admin@datalens.ai` | `AdminPass123!` | Pro Plan, Admin Dashboard, Telemetry & User Directory |
| **Student Scholar** | `student@datalens.ai` | `StudentPass123!` | Student Plan (₹99/mo), Full Gemini AI, PDF Reports |

*(You can also sign up with any custom email on the register page or test with instant one-click demo credentials)*

---

## 💳 Pricing Tiers

- **Free Plan (₹0)**: 3 dataset analyses/mo, basic data quality audit, core visualizations.
- **Student Plan (₹99/mo)**: 25 dataset analyses/mo, full Gemini AI insights, interactive chat assistant, PDF report downloads.
- **Pro Plan (₹299/mo)**: Unlimited analyses, advanced outlier detection, custom exports, priority developer support.

---

## 🐳 Docker Deployment

Run the complete production-style platform with a single command:
```bash
docker-compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
