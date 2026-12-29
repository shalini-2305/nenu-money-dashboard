# Money Dashboard

Full-Stack Developer assessment project for **Nenu AI** — imports bank account (`bank-account.csv`) and credit card (`credit-card.json`) exports in a NestJS backend and renders an interactive financial dashboard in React + TypeScript.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React
- **Backend:** NestJS 11, TypeScript, Express (`@nestjs/platform-express`)
- **Storage:** File-backed JSON persistence (`backend/storage/db.json`)
- **Tooling:** Node.js, npm workspaces/scripts (`concurrently`), `tsx`, `oxlint`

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

## Screen Recording (Demo)

- **Walkthrough Video (<= 5 mins):** [Watch Demo Video](https://drive.google.com/file/d/14ouzn6CBffRk4OGhvjglB3Z4DhadAhyY/view?usp=sharing)

## Documentation

- [DESIGN.md](./DESIGN.md) — System architecture, data findings, key decisions, and trade-offs.
- [AI-NOTES.md](./AI-NOTES.md) — AI tools used, independent decisions, prompts, and corrections.
