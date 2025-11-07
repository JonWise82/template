# Project Manifest for Claude Code

## Project Context

This repository uses:

- Next.js 16 (App Router)
- TypeScript (strict mode)
- Tailwind CSS (if UI)
- shadcn/ui component library for frontend UI development
- Firebase (Firestore, Auth, Hosting, Functions)
- Data Access Layer (DAL) for all Firestore interactions
- Domain: Environmental / Safety‑engineering (e.g., hazard modelling, ALARP, DSEAR/ATEX)

## High‑Level Conventions

- Code must be modular, typed, testable and maintainable.
- Business logic lives under `src/services/`, data access under `src/dal/`, validation schemas under `src/models/`.
- Use Zod schemas for domain data models; **avoid `.optional()` unless explicitly required**.
- UI components go under `src/components/`, hooks under `src/hooks/`, utilities under `src/lib/`.
- **Use shadcn/ui components for all frontend UI development.** Install new components via `pnpm dlx shadcn@latest add <component-name>` rather than building custom UI primitives from scratch.
- React components: `PascalCase.tsx`, hooks `useXxx.ts`, utilities `camelCase.ts`.
- No default exports; use named exports everywhere.
- 2‑space indentation, single quotes, trailing commas where allowed.

## Testing & Build Workflow

- Use Vitest/Testing Library for unit/integration tests.
- External dependencies must be mocked in tests (e.g., HTTP calls, Firestore).
- Before merge:
  ```bash
  pnpm run lint && pnpm run type‑check && pnpm run test && pnpm run build
  ```
- Aim for coverage ≥ 80%.
- Code that touches hazard or risk logic should have appropriate unit tests verifying physical‑unit correctness (kg/h, µg m⁻³, etc).

## Branching & Pull Request Workflow

- Branch names: `feature/<short>`, `fix/<short>`, `chore/<short>`.
- Commit messages: follow Conventional Commits (e.g., `feat(dal): add fetchHazardZone`).
- PR description: summary of changes, issue link, testing done. If change touches safety/hazard logic include `SAFETY‑REVIEW` tag in PR.
- Do not merge directly to `main`; all changes go via PR and human review.

## Architecture & Domain Patterns

- UI layer should **never** directly query Firestore; always use DAL functions in `src/dal/`.
- Services in `src/services/` hold business logic, not UI concerns.
- Zod schemas live in `src/models/`; data flows from DAL → service → UI with validation at each boundary.
- Any module modelling hazards/risks must include comments marking it as `// SAFETY‑CRITICAL:` and include audit trail or review comment.

## Security & Compliance

- Never commit secrets or API keys. Use `.env.local` for dev; use environment variables and secure config in CI/production.
- Validate all user/external inputs; follow least‑privilege principle for Firebase rules and functions.
- For any logic impacting major hazard or environmental risk, ensure traceability, comments, and human review.

## Usage Notes for Claude Code

- This file (`CLAUDE.md`) is loaded into context when Claude Code starts.
- Use sub‑agents (under `.claude/agents/`) for specialised tasks (e.g., code review, testing, refactor).
- Claude Code should **not** make schema changes (e.g., Firestore collection renames) or major architectural rewrites without explicit human instruction.
- Document key bash commands, scripts, or workflow quirks here so Claude has easy reference.

## Useful Commands & Scripts

- `pnpm dev` — start Next.js dev server
- `pnpm lint` — linting and formatting checks
- `pnpm type‑check` — TypeScript type check
- `pnpm test` — run test suite
- `pnpm build` — production build
- `firebase deploy` — deploy to Firebase Hosting & Functions

## Additional Notes

If you see folders or modules with special rules (e.g., `src/services/hazard/`), you may create nested `CLAUDE.md` or `AGENTS.md` there to refine rules locally.
When you make changes to workflow, architecture or conventions, update this document so Claude remains aligned with the current state.

---

_End of Project Manifest for Claude Code_
