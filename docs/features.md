# Family Recipe & Meal Planning App – All Features (FM-001 → FM-030)

> Use this Markdown file to import or manage all features as GitHub Issues.
> Suggested labels: `feature`, `family-meal-planner`, `spec-approved`.

---

# FM-001 – Family Recipe Library

**Goal:** Let a signed-in family browse and save family-suitable recipes.
**Acceptance Criteria**

1. List/grid of recipes with image, title, and tags.
2. Recipe detail page shows ingredients and steps.
3. “Add to Family Favourites” shared across family.
4. Responsive on mobile.
   **Data / Entities**

- `recipes/{recipeId}`
- `families/{familyId}/favourites/{recipeId}`
  **Notes**
  Public recipes only for MVP.

---

# FM-002 – Advanced Recipe Filters

**Goal:** Help families filter recipes by time, diet, or ingredients.
**Acceptance Criteria**

1. Filter by prep time, diet type, tags.
2. Combine filters logically.
3. Empty result handled.
4. Filters persist on reload.
   **Data / Entities**

- `recipes/{recipeId}` fields: `diet`, `totalMinutes`, `tags`.
  **Notes**
  Start client-side.

---

# FM-003 – Recipe Scaling

**Goal:** Adjust ingredient quantities to match family size.
**Acceptance Criteria**

1. User sets servings; ingredients auto-scale.
2. Scaled values flow into shopping list.
3. Units preserved.
   **Data / Entities**

- `servings` in recipe doc; client computes scaled quantities.
  **Notes**
  Client-only scaling for MVP.

---

# FM-004 – Ingredient Substitution

**Goal:** Suggest ingredient alternatives for allergies or availability.
**Acceptance Criteria**

1. User can request substitute options.
2. Substitutes annotated in UI.
3. Stored for future filtering.
   **Data / Entities**

- `recipes/{recipeId}.ingredients[{name, substitutes:[]}]`
  **Notes**
  Stretch; basic static list acceptable.

---

# FM-005 – Step-by-Step Cooking Mode

**Goal:** Provide a guided cooking mode for each recipe.
**Acceptance Criteria**

1. “Cook Mode” shows steps one by one.
2. Timer available for steps with durations.
3. Works offline.
4. Accessible and touch-friendly.
   **Data / Entities**

- `recipes/{recipeId}.steps[{order,text,durationSeconds?}]`

---

# FM-006 – Kid-Friendly Mode

**Goal:** Simplify instructions for children helping in kitchen.
**Acceptance Criteria**

1. Visual or audio guidance.
2. Safe-language prompts.
3. Large buttons for navigation.
   **Data / Entities**

- Local UI mode only.
  **Notes**
  Stretch feature.

---

# FM-007 – Weekly Family Meal Planner

**Goal:** Plan meals for 7 days with breakfast, lunch, dinner, snacks.
**Acceptance Criteria**

1. Grid per day and slot.
2. Add recipes or custom meals.
3. Auto-save; reloads on refresh.
4. Copy last week.
   **Data / Entities**

- `families/{familyId}/mealPlans/{weekId}.days[...]`

---

# FM-008 – Shared Family Planner Access

**Goal:** Enable collaborative planning for all family members.
**Acceptance Criteria**

1. Shared via `familyId`.
2. Parent can edit, child view-only.
3. Realtime updates.
   **Data / Entities**

- `families/{familyId}.members[{userId,role}]`

---

# FM-009 – Recurring Meal Themes

**Goal:** Allow reusable weekly meal patterns.
**Acceptance Criteria**

1. Save a week as a “template”.
2. Reapply it to a new week.
   **Data / Entities**

- `families/{familyId}/mealTemplates/{templateId}`
  **Notes**
  Stretch.

---

# FM-010 – AI Meal Suggestions

**Goal:** Recommend meals using past preferences.
**Acceptance Criteria**

1. Suggest daily meals fitting dietary profiles.
2. Learn from previous favourites.
   **Data / Entities**

- Derived from `families/{familyId}/mealHistory`.
  **Notes**
  Stretch; optional OpenAI/Firebase ML integration.

---

# FM-011 – Shopping List Generator

**Goal:** Convert meal plan to single family shopping list.
**Acceptance Criteria**

1. Aggregate ingredients from plan.
2. Group duplicates.
3. Add/remove manually.
4. Persist for family.
   **Data / Entities**

- `families/{familyId}/shoppingLists/{listId}.items[]`

---

# FM-012 – Smart Grocery Grouping

**Goal:** Group list items by aisle/category.
**Acceptance Criteria**

1. Ingredients categorised by store section.
2. Editable group order.
   **Notes**
   Stretch.

---

# FM-013 – Real-Time Sync

**Goal:** Keep lists and plans live between devices.
**Acceptance Criteria**

1. Updates appear instantly for all users.
2. Conflicts resolved last-write-wins.
   **Data / Entities**

- Firestore realtime listeners.

---

# FM-014 – Pantry Tracker

**Goal:** Track current pantry inventory.
**Acceptance Criteria**

1. Add/edit/delete pantry items.
2. Suggest recipes from available ingredients.
   **Data / Entities**

- `families/{familyId}/pantry/{itemId}`

---

# FM-015 – Budget Awareness

**Goal:** Track grocery costs.
**Acceptance Criteria**

1. Estimate total cost of shopping list.
2. Show cheaper ingredient alternatives.
   **Notes**
   Stretch.

---

# FM-016 – Family Profiles

**Goal:** Store member details and preferences.
**Acceptance Criteria**

1. Add members (name, age, role).
2. Store allergies, dislikes, portions.
3. Shared among family.
   **Data / Entities**

- `families/{familyId}.members[]`

---

# FM-017 – Picky Eater Mode

**Goal:** Suggest milder or hidden-veg recipes.
**Acceptance Criteria**

1. Detect dislikes from profile.
2. Suggest replacements.
   **Notes**
   Stretch.

---

# FM-018 – Nutrition Insights

**Goal:** Display calorie/macro data for weekly plan.
**Acceptance Criteria**

1. Show totals per day and week.
2. Flag unbalanced days.
   **Notes**
   Stretch.

---

# FM-019 – Meal Prep & Leftover Tracking

**Goal:** Track cooked meals and leftovers.
**Acceptance Criteria**

1. Mark meals as “cooked” or “leftover”.
2. Show expiry after 2 days.
3. Suggest reuse.
   **Data / Entities**

- `families/{familyId}/leftovers/{leftoverId}`

---

# FM-020 – Notifications & Reminders

**Goal:** Remind users to shop or cook.
**Acceptance Criteria**

1. Opt-in preferences per user.
2. Meal prep and expiry reminders.
   **Data / Entities**

- `users/{userId}/settings/notifications`

---

# FM-021 – Voice Search

**Goal:** Allow hands-free search for recipes.
**Acceptance Criteria**

1. Speech-to-text input.
2. Display filtered results.
   **Notes**
   Stretch.

---

# FM-022 – Offline Access

**Goal:** Access key data offline.
**Acceptance Criteria**

1. Cache current plan and recipes.
2. Sync on reconnect.
   **Notes**
   Use Firestore persistence + IndexedDB.

---

# FM-023 – Cloud Sync & Backup

**Goal:** Restore family data across devices.
**Acceptance Criteria**

1. Login retrieves family data.
2. All data lives under `familyId`.
   **Data / Entities**

- `users/{userId}` → `familyId` → `families/{familyId}`

---

# FM-024 – Social Sharing

**Goal:** Share recipes or plans externally.
**Acceptance Criteria**

1. Generate share link or export PDF.
   **Notes**
   Stretch.

---

# FM-025 – Grocery Delivery Integration

**Goal:** Connect shopping list with online supermarkets.
**Acceptance Criteria**

1. Export list to partner API.
2. Optionally open store cart.
   **Notes**
   Stretch.

---

# FM-026 – AI Family Meal Planner (Premium)

**Goal:** Auto-generate balanced weekly plans.
**Acceptance Criteria**

1. Suggest week plan based on preferences.
2. User can regenerate or adjust.
   **Notes**
   Premium / stretch.

---

# FM-027 – Budget Optimiser (Premium)

**Goal:** Minimise cost and waste automatically.
**Acceptance Criteria**

1. Suggest swaps or portion adjustments.
2. Highlight cheapest week plan.
   **Notes**
   Stretch.

---

# FM-028 – Accessibility & Inclusive Design

**Goal:** Ensure app usability for all users.
**Acceptance Criteria**

1. High-contrast/dark mode.
2. Keyboard navigation.
3. Large touch targets.
4. Alt text for images.
   **Data / Entities**

- `users/{userId}/settings/ui`

---

# FM-029 – Data Privacy

**Goal:** Secure child and family data.
**Acceptance Criteria**

1. Only family members can read/write.
2. Child data not public.
3. Firestore rules tested.
   **Data / Entities**

- Security Rules enforce `familyId` isolation.

---

# FM-030 – Analytics Dashboard (Admin)

**Goal:** View aggregated usage insights.
**Acceptance Criteria**

1. Track most-cooked recipes, plan frequency.
2. Basic charts in admin view.
   **Notes**
   Stretch; admin only.

---
