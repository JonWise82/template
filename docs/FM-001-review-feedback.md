# Review Feedback for FM-001 Delivery Plan Alignment

## Strengths / Good Implementations

- The favourites toggle API now validates Firebase ID tokens with the Admin SDK before mutating data, bringing the endpoint in line with the security expectations from the delivery plan.
- The updated `useFavouriteToggle` hook retrieves an ID token from the signed-in user and forwards it on each mutation request, which pairs well with the hardened API route and keeps the optimistic UI flow intact.

## Issues or Concerns

1. `FamilyProvider` is intended to fulfil the plan’s requirement for a family/favourites context, but the module is missing the `'use client';` directive even though it calls `useState`/`useEffect`. Next.js will treat it as a Server Component and throw at runtime, preventing the context from ever hydrating.

:::task-stub{title="Mark FamilyProvider as a client component"}

1. Open `src/components/auth/FamilyProvider.tsx` and add the `'use client';` directive before all imports so the provider is compiled as a Client Component.
2. Verify the file only imports client-safe modules after adding the directive, then run `pnpm lint && pnpm type-check` to confirm Next.js no longer flags hook usage in a server context.
   :::

3. The new middleware guards `/recipes` by checking for a `__session` cookie, but nothing in the auth flow ever sets that cookie—authentication is still tracked purely via Firebase client state. As a result, every request to `/recipes` will redirect to `/login`, even for legitimately signed-in users, violating the delivery plan’s routing requirement.

:::task-stub{title="Make middleware honor real Firebase sessions"}

1. Introduce a session-establishment step (e.g., an API route under `src/app/api/auth/session/route.ts`) that exchanges the client ID token for a Firebase session cookie via `adminAuth.createSessionCookie`, and call it from the sign-in flow in `src/components/auth/AuthProvider.tsx` after successful authentication.
2. Update `middleware.ts` to verify the session cookie with `adminAuth.verifySessionCookie` and only redirect when verification fails, ensuring authenticated families can reach `/recipes`.
3. Add tests (unit or integration) that cover both authenticated and unauthenticated navigation through the middleware to guard against regressions.
   :::

## Suggested Improvements

- Add the client directive to `FamilyProvider` so the family/favourites context can mount as intended and satisfy the plan’s context-handling requirement.
- Implement a real Firebase session handshake and update the middleware accordingly, ensuring `/recipes` remains protected without blocking valid users.
