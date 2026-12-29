# Money Dashboard

Full-Stack Developer assessment project for **Nenu AI** — imports bank account (`bank-account.csv`) and credit card (`credit-card.json`) exports in a NestJS backend and renders an interactive financial dashboard in React + TypeScript.

## Project Structure

```text
nenu-money-dashboard/
├── backend/           # NestJS + TypeScript API & file-backed storage
├── frontend/          # React + TypeScript + Vite + Tailwind CSS
├── data/              # Source transaction exports (read-only)
│   ├── bank-account.csv
│   └── credit-card.json
├── package.json       # Root scripts to install, build, and run both apps
└── README.md
```

## Quick Start (One Command)

### Prerequisites

- Node.js (v20+)
- npm

### From a Clean Clone

Install dependencies once and start both the backend (`http://localhost:3001`) and frontend (`http://localhost:5173`):

```bash
npm run install:all && npm run dev
```

Once installed, start the whole app anytime with:

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.
