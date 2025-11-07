## FM-001 Delivery Plan – Family Recipe Library

### 1. Context & Objectives

- Build the initial family recipe library so signed-in families can browse public recipes, view details, and share favourites across the household. The solution must deliver a recipe list/grid, detail views with ingredients and steps, a shared “Add to Family Favourites” capability, and a responsive mobile-first experience.

### 2. Success Criteria

- Listing view surfaces published recipes with imagery, title, tags, and favourite state.
- Detail view exposes the canonical recipe fields (summary, metadata, ingredients, steps) and allows toggling favourites.
- Favourite state is stored per family, updates optimistically, and is reflected everywhere.
- Experience is mobile-first with graceful scaling to tablet/desktop.

### 3. Data Model & Validation

- Create `src/models/recipe.ts` with a Zod schema and TypeScript types containing:
  ```
  {
    title: string;
    slug: string;
    summary: string;
    tags: string[];
    diet: 'omnivore' | 'vegetarian' | 'vegan' | 'pescatarian' | 'gluten-free' | 'other';
    totalMinutes: number;
    servings: number;
    storageImagePath: string;      // Firebase Storage path
    sourceUrl?: string;
    ingredients: string[];         // “2 cups flour” style strings
    steps: string[];               // Plain instruction strings
    createdBy: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
    isPublished: boolean;
    isPublic: boolean;
  }
  ```
- The schema above represents the FM-001 subset of the broader recipe model. Fields such as `authorName`, `cuisine`, `difficulty`, `allergens`, and `equipment` remain out of scope for this milestone but must be considered when extending beyond FM-001.
- `slug` is unique across recipes and is the primary lookup for `/recipes/[slug]`. Handle collisions during creation by surfacing `ERR_SLUG_EXISTS` and prompting authors to adjust the title.
- Create `src/models/favourite.ts` holding:
  ```
  {
    recipeRef: DocumentReference | recipeId: string;
    addedBy: string;
    addedAt: Timestamp;
    notes?: string;
  }
  ```
- Export constants (e.g., `RECIPE_DIETS`, `MAX_TAGS`) from `src/constants/recipes.ts` for reuse in UI and validation.

### 4. Firestore & Storage Structure

- Collections:
  - `recipes` (document ID = recipeId). Only `isPublished && isPublic` recipes appear in FM-001.
  - `families/{familyId}/favourites/{recipeId}` with doc ID equal to `recipeId` for idempotent toggles.
- Implement or document a seeding script (`scripts/seed-recipes.ts`) for local development with sample recipe data referencing Firebase Storage image paths. The script reads from `docs/fixtures/fm-001-recipes.json`, uploads companion images from `docs/fixtures/storage/recipes/`, and creates both Firestore documents and matching Storage objects when missing.
  ```
  Usage:
  pnpm tsx scripts/seed-recipes.ts --project <firebase-project-id>
  # Seeds recipes + uploads Storage files for FM-001 sample content
  ```
- Store recipe images in Firebase Storage and retrieve URLs via `getDownloadURL` when rendering.

### 5. Data Access Layer (DAL)

- `src/dal/recipes.ts`
  - `listPublishedRecipes()`
  - `getRecipeBySlug(slug)`
  - Helper to resolve Storage download URLs (server-only utility memoised per request to avoid redundant signed URL calls).
  - Return typed `Promise<Recipe[]>` / `Promise<Recipe | null>` with structured errors.
- `src/dal/favourites.ts`
  - `getFamilyFavouriteIds(familyId)`
  - `toggleFavourite({ familyId, recipeId, userId })`
  - All functions validate inputs against the Zod schemas before returning.

### 6. Services & Business Logic

- `src/services/recipes.service.ts`
  - Wrap DAL operations, filter out anything not `isPublished && isPublic`, map Storage paths to URLs via a server-only helper, and expose cached/read-through helpers for server components.
- `src/services/favourites.service.ts`
  - Confirm the signed-in user’s `familyId` (from `users/{userId}.familyId`) before writing. If absent, abort and surface `ERR_NO_FAMILY` to the UI for handling.
  - Provide optimistic toggle logic and descriptive domain errors (e.g., `ERR_FAMILY_MISMATCH`).

### 7. Auth & Context Handling

- Guard `/recipes` routes via `middleware.ts`, redirecting unauthenticated visitors to `/login` before the route tree renders.
- Extend existing auth context (or create `useFamilyContext`) to supply `{ user, familyId, favouriteIds }`.
- On login, fetch `users/{userId}` once to hydrate `familyId` and cache it client-side.

### 8. Hooks

- `useRecipes()` and `useRecipeDetail(slug)` (SWR/React Query or custom fetch) for data fetching in client components.
- `useFavouriteToggle(recipeId)` that:
  - Exposes `{ isFavourite, toggle, status, error }`.
  - Implements optimistic updates with rollback on failure.
  - Disables the toggle while `status === 'loading'` and emits failure toasts via `useToast` from shadcn/ui when mutations fail.

### 9. Routing & Page Structure (Next.js App Router)

- `/src/app/recipes/page.tsx` (server component):
  - Fetch recipes via service.
  - Render responsive grid of `RecipeCard`s.
  - Provide `loading.tsx` skeleton and `error.tsx` boundary.
- `/src/app/recipes/[slug]/page.tsx` (server component):
  - Fetch recipe detail by slug.
  - Render hero image, metadata chips (diet, totalMinutes, servings), ingredient list, steps, favourite toggle.
  - Add `loading.tsx` and `error.tsx`.

### 10. UI Components (shadcn + Tailwind)

- `RecipeCard.tsx`
  - Props: recipe summary, favourite state, toggle handler.
  - Displays image, title, tags, diet badge, prep time/servings chips.
  - Shows filled/outline heart icon reflecting favourite state.
- `FavouriteToggle.tsx`
  - Accessible button (`aria-pressed`), optimistic feedback, toast messaging on errors.
- `RecipeDetailHeader.tsx`, `RecipeIngredientList.tsx`, `RecipeStepList.tsx` for modular composition.

### 11. Responsive Design

- Mobile-first grid:
  - `grid-cols-1` up to 640 px.
  - `sm:grid-cols-2` from 641–1023 px.
  - `lg:grid-cols-3` from 1024 px upward.
- Ensure cards have minimum tap height (≥48 px) and adequate spacing.
- Detail page stacks content vertically on mobile; switch to two-column layout ≥1024 px (image/meta vs ingredients/steps).

### 12. Favourites UX

- Toggle button available on both listing cards and detail page.
- Reflect current state by comparing recipe ID against `familyFavouriteIds`.
- Apply optimistic update sequence:
  1. Flip local state immediately.
  2. Trigger service mutation.
  3. On error, revert, re-enable the toggle, and show a `useToast` message (e.g., “We couldn’t update your favourites. Try again.”).

### 13. Security & Firestore Rules

- Update `firestore.rules`:
  - Allow read access to `recipes` documents where `isPublished && isPublic`.
  - Restrict `families/{familyId}/favourites/{recipeId}` read/write to authenticated users with matching `users/{userId}.familyId`.
- Write Firebase Emulator tests (`pnpm test` target) covering authorised vs unauthorised access.
- Explicitly support published-but-private recipes (`isPublished === true`, `isPublic === false`) for future feature toggles; DAL queries must filter to `isPublished && isPublic` before returning results and rules must keep private recipes inaccessible.

### 14. Testing & QA

- **Unit tests**: Zod schemas, DAL functions (mock Firestore/Storage), services logic.
- **Component tests**: Recipe list renders cards, favourite toggle updates state, detail page shows sections.
- **Integration/E2E**: Playwright flow—login, view recipe list, open detail, toggle favourite (with emulator backend).
- **Responsive checks**: Visual assertions or manual QA at 360 px, 768 px, 1280 px breakpoints.
- **Testing environment**: FM-001 flows are fully testable against Firebase emulators. Start them with `pnpm dlx firebase-tools@latest emulators:start` before running tests.

### 15. Delivery Checklist

1. Implement models/constants → commit.
2. Build DAL & services, including tests → commit.
3. Implement hooks/context updates → commit.
4. Create routes & components with styling → commit.
5. Wire favourites and optimistic UX → commit.
6. Update Firestore rules + emulator tests → commit.
7. Add documentation (README/feature notes) summarising data model and usage.
8. Run `pnpm lint`, `pnpm type-check`, `pnpm test`, `pnpm build`.
9. Prepare rollout notes and ensure sample data is available.

### Technical Notes

- Firestore timestamps use the modular SDK `Timestamp` type (`import { Timestamp } from 'firebase/firestore'`). Use `serverTimestamp()` when creating documents and map to the shared type.
- This is a Next.js App Router project with `src/` directory enabled; route modules live under `src/app/...`, DAL under `src/dal/...`, and services under `src/services/...`.

### Testing

⚠️ Not run (planning-only deliverable).
