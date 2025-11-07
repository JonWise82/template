# Review Issues from Code Review

## Issue 1: `/recipes` index implemented as client component

The `/recipes` index page was implemented as a client component that fetches recipes via `useRecipes`, contrary to the delivery plan requirement for a server component using the recipes service. This duplicates fetching logic on the client and loses the intended server-rendered data flow.

:::task-stub{title="Render recipe index via server component"}

1. In `src/app/recipes/page.tsx`, remove the `'use client'` directive and fetch recipes with `await getPublishedRecipes()` from `@/services/recipes.service`.
2. Extract the favourite-aware grid into a dedicated client component (e.g., `RecipeGridClient`) that accepts the pre-fetched recipes and manages `useFamily`/`useFavouriteToggle` state for each card.
3. Render that client wrapper from the server component and keep the existing `loading.tsx`/`error.tsx` files for skeleton and error handling.
   :::

## Issue 2: Incorrect typing of `params` in recipe slug route

Both the detail page and API handler type `params` as a `Promise` and `await` it, even though Next.js passes a plain object. This signature is confusing and risks future type-checking errors.

:::task-stub{title="Fix recipe slug route params typing"}

1. Update `src/app/recipes/[slug]/page.tsx` so the function signature expects `{ params: { slug: string } }` and access `params.slug` directly without awaiting.
2. Make the same change in `src/app/api/recipes/[slug]/route.ts`, removing the unnecessary `await params`.
3. Run `pnpm lint` and `pnpm type-check` to confirm the corrected signatures satisfy Next.js’ type expectations.
   :::

## Suggested Improvement: Expand automated coverage

The delivery plan calls for unit coverage of DAL/services and emulator-based rule checks, but the current tests focus on schema/constants only. Expand automated coverage to align with the QA goals.

:::task-stub{title="Add service and rules test coverage"}

1. Add unit tests for Firestore DAL and recipes service modules covering success and error flows.
2. Implement emulator-based Firestore security rule tests that validate the new rules for recipe visibility and family favourites.
3. Ensure the new tests run via `pnpm test` in CI.
   :::
