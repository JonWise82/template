# AGENTS.md

## 1. Purpose

This file defines how autonomous or semi-autonomous coding agents (e.g. OpenAI Codex, GitHub Copilot Workspace, or similar tools) should interpret, modify, and extend this repository.

It ensures all agent-generated work aligns with the necessary software engineering standards, clean-code principles, and domain-specific safety requirements.

---

## 2. Project Overview

- **Stack:** Next.js 16 (App Router) · TypeScript (strict mode) · Tailwind CSS · Firebase (Firestore, Auth, Firebase App Hosting)
- **UI Library:** shadcn/ui — use shadcn components for all frontend UI development
- **Pattern:** Component-level rendering + Data Access Layer (DAL) for Firestore interactions
- **Validation:** Zod schemas for data validation where needed
- **Purpose:** Build a meal planning application with recipe management and user favorites

Agents must preserve correctness, clarity, and user experience in any generated code.

All planning artifacts (e.g. task breakdowns, design notes, or implementation strategies) and resulting code changes must
explicitly consider the end-user experience—call out user-facing impacts, accessibility implications, and usability risks,
then implement solutions that uphold or improve those qualities.

---

## 3. Repository Structure

```
/src/
  /app/            ← Next.js App Router routes and server components
  /components/     ← Reusable UI components
  /constants/      ← App constants (collections, routes, errors)
  /dal/            ← Firestore Data Access Layer (fetch/update/validate)
  /hooks/          ← Custom React hooks
  /lib/            ← Utilities, helpers, configuration
  /models/         ← Zod schemas and typed models
  /services/       ← Domain/business logic
  /tests/          ← Unit & integration tests
  /types/          ← Shared TypeScript types
  /utils/          ← Helper functions
/public/           ← Static assets (images, icons, PDFs)
```

**Agents must:**

- Place new code in the correct folder by responsibility.
- Use the DAL for all Firestore interactions (no direct SDK calls elsewhere).
- Avoid modifying `/public/`, `/node_modules/`, `.firebase/`, or build artefacts.

---

## 4. Coding Conventions

- **Language:** TypeScript only.
- **Imports:** Use ES modules; no `require`.
- **Exports:** Named exports only.
- **UI Components:** Use shadcn/ui components for all frontend development. Install new components via `pnpm dlx shadcn@latest add <component-name>` rather than building custom UI primitives.
- **Naming:**
  - Components → `PascalCase.tsx`
  - Hooks → `useXxx.ts`
  - Utilities / services → `camelCase.ts`
- **Formatting:**
  - 2-space indentation
  - Single quotes
  - Trailing commas
  - No unused variables or `any` types
- **Validation:**
  - Use Zod schemas for data validation where needed
  - Follow TypeScript best practices for type safety
- **Comments:**
  - JSDoc for exported functions/classes.
- **Functional style:** Prefer pure functions, immutability, and composition over inheritance.

---

## 5. Testing & Quality Checks

All changes must be testable and type-safe.

- **Framework:** Vitest / Testing Library for unit and integration tests, Playwright for end-to-end (E2E) tests
- **Required checks before merge:**
  ```bash
  pnpm run lint \
    && pnpm run type-check \
    && pnpm run test \
    && pnpm run test:e2e \
    && pnpm run build
  ```
- **Coverage target:** ≥ 80 %
- **Test authoring expectations:**
  - Every feature or bug fix must include or update unit tests (`pnpm run test`) that validate the smallest pieces of logic.
  - Integration tests must exercise cross-module behavior (e.g. DAL ↔ services ↔ UI) whenever data flow or side effects change.
  - Add or adjust Playwright E2E tests (`pnpm run test:e2e`) for user journeys affected by the change. If an E2E scenario does not exist, create one or document why it is not required in the PR description.
  - Capture and attach up-to-date UI snapshots (screenshots or recordings) for any user-facing change whenever the environment allows it, noting any limitations in the PR if a snapshot cannot be produced.
- **Rules:**
  - External calls must be mocked (e.g. `msw`, `vi.fn`).
  - DAL and services tests must validate correct units and data bounds.
  - All tests must pass locally and in CI prior to merge.
  - PR descriptions must explicitly list the unit, integration, and E2E commands executed (including skipped steps with justification).

---

## 6. Development & Build Commands

```bash
pnpm dev            # Local development (Next.js)
pnpm lint           # ESLint + Prettier checks
pnpm type-check     # TypeScript validation
pnpm test           # Run all tests
pnpm build          # Production build
pnpm export         # Static export (if applicable)
firebase deploy     # Deploy Hosting + Functions
```

Agents may reference but not modify CI/CD configuration files unless instructed.

---

## 7. Git & Pull Request Workflow

- **Branch names:**
  - `feature/<short-description>`
  - `fix/<short-description>`
  - `chore/<short-description>`
- **Commit format:** Conventional Commits
  Example: `feat(dal): add updateHazardZone function`
- **Pull Requests:**
  - Include summary, reasoning, and testing evidence.
  - Provide visual validation for UI updates via attached screenshots or videos when feasible.
  - Must pass all checks before merge.
- **Merging:** No direct commits to `main` / `master`.

---

## 8. Architecture & Domain Patterns

- **Separation of concerns:**
  - UI → `/app` and `/components`
  - Business logic → `/services`
  - Data access → `/dal`
  - Validation → `/models`
- **Firestore access:** through DAL only (CRUD helpers with validation).
- **Async operations:** use `try / catch` + typed error objects.
- **No hidden side effects:** functions should not write to Firestore or console unless expected.

---

## 9. Security & Compliance

- Never commit secrets or API keys.
- Use `.env.local` for dev and environment-configured secrets in CI.
- Validate all external inputs server-side.
- Apply the principle of least privilege for Firebase Rules / Functions.

---

## 10. Agent Permissions & Limitations

Agents **may:**

- Refactor for clarity, type safety, and consistency.
- Add or update tests, documentation, and non-breaking features.
- Extend DAL or services if following established patterns.

Agents **must not:**

- Introduce new external dependencies (> 1 MB or unvetted).
- Commit directly to protected branches.
- Remove or alter safety-review comments.

---

## 11. Human Review Requirements

Any change that impacts:

- Data model / Firestore schema
- Authentication, authorization, or security
- Third-party dependencies or configurations
  must be reviewed by a human maintainer prior to merge.

---

## 12. Nested AGENTS.md Files

Subdirectories may include their own `AGENTS.md` files to refine these rules locally.
For example:

Nested files override or complement these root rules for that folder tree.

---

## 13. Continuous Improvement

This document should evolve with the codebase.
When new architectural standards, test frameworks, or compliance processes are introduced, update this file so agents always operate within the correct context.

---

_End of AGENTS.md_
