# AGENTS.md — APFlex Frontend Instructions

Project: APFlex (ArabianPay Flex)  
Company: ArabianPay  
Domain: BNPL / Fintech  
Primary Language: Arabic (RTL)

---

## 1. Tech Stack

- Framework: React + Vite
- Language: TypeScript
- Routing: React Router
- State Management:
  - Server state: React Query
  - Local state: React hooks
- Styling: RTL-aware system (Tailwind or CSS Modules)
- Target: Web (Mobile-first), future Mobile App

---

## 2. Security Rules (CRITICAL)

- No secrets in frontend code
- Tokens must NOT be stored in localStorage
- Avoid logging sensitive data

---

## 3. API Usage

- API base URL via `import.meta.env`
- Use HTTPS only
- All API access wrapped in typed services
- Errors handled centrally

---

## 4. Arabic Rules

- Dont use arabic numbers

---

## 5. User Flow Logic

Registration steps:

1. Phone registered check
2. Nafath verification
3. Fetch CR
4. Select CR
5. KYC
6. Show installments
7. Pay

User must always resume from last completed step.

---

## 6. Code Quality Rules

- Type-safe code (no `any`)
- Clear naming conventions
- Small, focused components
- Avoid magic numbers
- No inline styles
- No direct API calls inside components

---

## 7. Goal

Produce a **secure, scalable, RTL-correct, fintech-grade frontend** for APFlex.

When in doubt:

- Choose security over convenience
- Choose clarity over cleverness
- Choose consistency over speed
