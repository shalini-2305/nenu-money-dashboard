# AI Notes

## 1. AI Tools Used
- **Antigravity** (AI coding assistant) using the **Gemini Hydrogen (Medium)** model for project scaffolding, backend data parsing, UI component refactoring, and verification.

## 2. What I Decided Myself Before Asking AI
- **Architecture & Stack**: Starting with a clean React + TypeScript + Vite + Tailwind CSS + React Router + Lucide React frontend ("Hello Dashboard" first, before wiring the backend), then integrating a NestJS backend with file-backed JSON storage (`db.json`) and a single root `npm run install:all && npm run dev` startup command.
- **Folder Structure**: Keeping a clean separation between `frontend/` (`components/`, `pages/`, `layouts/`, `hooks/`, `services/`, `types/`, `utils/`), `backend/`, and read-only `data/`.
- **Data & Domain Rules**: Treating `data/` as strictly read-only, deduplicating by transaction reference/ID, separating internal transfers from expenses, and preserving user category overrides across reloads.
- **UI/UX Direction**: Following the Nenu Design System 3.0 tokens (`Plus Jakarta Sans`, violet/mist palette, `24px` cards, sparklines, and motion curves) from `Nenu_UI assignment.html`, and stacking **Expenses by category** below **Income and expenses by month**.

## 3. Main Instructions I Gave

1. Initial setup prompt:
   > "I am starting a Full-Stack Developer assessment project for Nenu AI called Money Dashboard.
   > I want you to create the initial project setup only. Do not build the complete assessment yet.
   > 1. Project setup: Create a React + TypeScript application using Vite (React.js, TypeScript, Tailwind CSS, React Router, Lucide React icons). Prepare the project so that we can integrate a Node.js/NestJS backend and MongoDB later.
   > 2. Initial folder structure (`frontend/src/{components,pages,layouts,hooks,services,types,utils}`, `backend/`, `README.md`, `.gitignore`, `package.json`).
   > 3. Create a simple Hello Dashboard (sidebar with Overview and Transactions, top bar, 3 summary cards at ₹0, welcome message, clean responsive SaaS style).
   > 4. Keep code clean, reusable, functional TypeScript components; no dummy complex financial data; no backend yet; no TypeScript or build errors.
   > 5. Configure `npm run dev` and verify it starts."
2. > "make this UI more professional ..change the card UI make it more professional and use reusable components for each UI like card, dropdown , font size, color, etc.."
3. > "the design also given in the pdf file. and refer the html file for graphics and animation of dashboard"
4. > "give Expenses by category section below the Income and expenses by month section"

## 4. One Place Where the AI Was Wrong & How I Noticed
- **What happened**: Initially, the AI wrote inline UI markup directly inside the page files instead of creating reusable components for cards, dropdowns, and typography, which made the code repetitive and harder to maintain.
- **How I noticed**: When reviewing the generated page components, I saw repeated card and dropdown markup across the dashboard and transactions views. I stepped in and instructed the AI to extract clean, reusable UI components (`Card`, `Dropdown`, `Typography`, etc.) so the code stays modular, clear, and consistent across the app.
