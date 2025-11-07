### 1. Summary

The FM-001 build delivers polished recipe list and detail components, but the overall UX breaks down because middleware forces unauthenticated visitors to `/login` even though that route does not exist, and the landing layout offers no navigation or CTA to help families reach the recipe library or understand its value.

### 2. User Journey Walkthrough

#### Journey A – Gain access to the recipe library

- **Goal**: Sign in and reach the shared family recipe library.
- **Current flow**: 1) Land on the home page (no nav or CTA). 2) Manually enter `/recipes`; middleware redirects to `/login`. 3) `/login` 404s because no page exists.
- **Problems / friction**: The critical sign-in step is impossible; families hit a redirect loop. (See Forms & validation issue below.)
- **Impact**: **High** – completely blocks first-run adoption.
- **Recommendation**: Ship a proper `/login` route and surface the entry point in primary navigation.

#### Journey B – Browse recipes for the week

- **Goal**: Scan published recipes and open one for dinner planning.
- **Current flow**: 1) From home there is no pathway to the recipes list. 2) Once on `/recipes`, the page shows a grid but little framing about “family favourites” or next steps.
- **Problems / friction**: Users have to guess the URL and don’t see messaging that links the list to collaborative planning. (See Navigation/IA and Content issues below.)
- **Impact**: **Medium** – increases bounce risk even after login is fixed.
- **Recommendation**: Add a persistent header/CTA leading to `/recipes` and rewrite the hero copy to speak to Emily’s family-coordination goals.

#### Journey C – Favourite a recipe for the household

- **Goal**: Save a recipe so the whole family sees it.
- **Current flow**: 1) Tap the heart on a card. 2) If the user lacks a family record, the API returns `NO_FAMILY`; the hook shows an error toast but the page provides no guidance or call to create/join a family.
- **Problems / friction**: Emily only learns she needs a family via a transient toast and has no follow-up action. (See Feedback & states issue below.)
- **Impact**: **Medium** – core FM-001 feature feels broken for first-time households.
- **Recommendation**: Persist a banner/inline message explaining the requirement and link to family creation/onboarding.

### 3. UX Issues by Category

#### Navigation / IA

- **Issue**: The root layout renders children without any header, nav, or CTA, so there is no discoverable route into `/recipes` from the landing experience.
- **Why it’s a problem**: Families must guess URLs, undermining the “first 5 seconds” value proposition.
- **Fix**: Introduce a responsive header with links to Recipes, Dashboard, and auth actions, and expose a primary CTA on the hero.

:::task-stub{title="Add a primary navigation header with recipe entry points"}

1. Update `src/app/layout.tsx` to wrap `{children}` in a `<header>`/`<main>` structure and add a shadcn navigation bar with links to `/recipes`, `/dashboard`, and sign-in/out (use `useAuth` for state awareness).
2. Enhance `src/app/page.tsx` to render the new hero CTA that routes authenticated users directly to `/recipes` and unauthenticated users to `/login`.
3. Add a simple Playwright smoke test hitting `/` and asserting the nav links, plus adjust existing layout snapshots if any.
   :::

#### Forms & validation

- **Issue**: Middleware unconditionally redirects `/recipes` requests to `/login`, but no `/login` page exists in `src/app`, so the sign-in flow dead-ends.
- **Why it’s a problem**: Emily cannot even authenticate to see the recipe list, making FM-001 unusable.
- **Fix**: Build the `/login` route with an accessible form wired to `useAuth`, and ensure middleware redirection lands there.

:::task-stub{title="Implement the /login route required by middleware"}

1. Create `src/app/login/page.tsx` with a responsive shadcn form (email/password fields, Google button) that calls the `useAuth` context methods and handles errors inline.
2. Wire the new page into navigation (header CTA) and ensure successful sign-in redirects back to the `redirect` query param or `/recipes`.
3. Add Vitest coverage for the form validation logic and a Playwright happy-path test covering redirect from `/recipes` → `/login` → `/recipes`.
   :::

#### Content & microcopy

- **Issue**: The home hero simply says “Welcome to Meal Planner” with generic copy, giving no hint about family coordination, shared favourites, or next steps.
- **Why it’s a problem**: Persona Emily doesn’t learn why this tool beats her current spreadsheet/app mix, reducing motivation to log in.
- **Fix**: Rewrite the hero to highlight collaborative planning benefits and reinforce the CTA.

:::task-stub{title="Rewrite the home hero to communicate family meal-planning value"}

1. Replace the copy in `src/app/page.tsx` with persona-aligned messaging (e.g., “Plan a week of meals together, keep favourites in sync”) and add secondary text about allergy-safe coordination.
2. Introduce a prominent primary button (“View family recipes”) that links to `/recipes` or `/login` depending on auth state (use a client component wrapper if needed).
3. Update marketing content tests or snapshots to reflect the new copy.
   :::

#### Feedback & states

- **Issue**: When the API returns `NO_FAMILY`, `FamilyProvider` silently resets favourites to `[]`, leaving only a transient toast and no persistent guidance on how to fix the issue.
- **Why it’s a problem**: New households (common for FM-001 onboarding) cannot recover or discover how to enable favourites.
- **Fix**: Surface a dedicated “Create or join your family” state on the recipes page whenever `requiresFamily` is true.

:::task-stub{title="Guide users without a family through favourites requirements"}

1. Extend `FamilyProvider` to expose a `requiresFamily` flag when `getFavouriteIdsForUser` throws `NO_FAMILY`, rather than swallowing the error.
2. In `src/app/recipes/page.tsx`, conditionally render an inline shadcn alert/banner when `requiresFamily` is true, explaining the requirement and linking to the forthcoming family-setup flow.
3. Add unit coverage for the new provider state and adjust Playwright tests to assert the banner appears for users without a family document.
   :::

#### Accessibility / responsiveness

- **Issue**: Recipe tag badges rely on `text-xs` typography and pale backgrounds, which fall below recommended readability for older family members on mobile.
- **Why it’s a problem**: The grandparent persona may struggle to read dietary tags, undermining inclusive design goals from FM-028.
- **Fix**: Increase font size/contrast for badges and verify touch target spacing remains ≥48 px.

:::task-stub{title="Improve recipe tag readability on cards"}

1. Adjust the badge classes in `src/components/recipes/RecipeCard.tsx` to use at least `text-sm` with higher-contrast Tailwind palettes (e.g., `bg-green-200 text-green-900`).
2. Audit `FavouriteToggle` and badge spacing to keep tap targets ≥48 px, updating Tailwind classes as needed.
3. Update component snapshots/tests covering `RecipeCard` to reflect the new styles and run accessibility linting if available.
   :::

### 4. Quick Wins (Do Now, Low Effort)

- Ship the `/login` page so middleware redirects succeed and QA can verify the FM-001 flows.
- Drop a responsive header with a “Recipes” link and auth buttons into the layout to unblock discovery.
- Add a hero CTA on the home page that routes directly into the recipe library once signed in.
- Surface a persistent alert on `/recipes` when `FamilyProvider` reports no family, instead of relying on a toast.
- Increase badge typography contrast so dietary tags remain legible on small screens.

### 5. Larger Improvements (Design/Product Change)

- Design the complete family onboarding flow (create/join household, invite members) so the favourites banner can link to a real experience.
- Produce a storytelling landing page (hero, feature highlights, testimonials) that explains collaborative meal planning benefits before login.
- Map out a cohesive navigation IA (Recipes, Planner, Shopping List, Settings) anticipating future FM-series features.
- Consider a dedicated “Kid-friendly mode” entry point on the detail page to align with longer-term personas.

### Testing

- ⚠️ Not run (read-only UX review).

### Assumptions

- No standalone `mobile-first` specification file was found; mobile expectations were inferred from the FM-001 delivery plan’s emphasis on responsive grids and ≥48 px tap targets.
