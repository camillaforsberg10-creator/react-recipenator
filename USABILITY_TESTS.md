# Open Table usability scenario review

## Scope and method

These are static source walkthroughs of the React app and the matching `public/mockups/open-table.html` layout. They are **not live runtime tests**: a Vite server started at `http://127.0.0.1:5181/`, but no browser provider was available to exercise the page. No scenario below is reported as a live pass.

The requested layout keeps the recipe instructions in the main column and places the ingredient checklist and shopping-list action in a sticky right sidebar on desktop. “Try another recipe” sits beside the category selector. At the 760px breakpoint the columns stack in document order and the sidebar loses its internal scrolling.

## Scenarios

### 1. Initial category selection and recipe generation

**Steps**

1. Open the app with no category selected.
2. Wait for categories to load.
3. Choose a category and activate “Generate recipe.”

**Expected**

- The category selector is the first prominent control.
- The generation button is unavailable until a category is selected and while a request is running.
- A recipe from the selected category appears, with status feedback.

**Static walkthrough result: PASS. Live runtime: NOT RUN.** The app starts with an empty selection. `CategorySelector` displays a loading state; the generation button is disabled while `selected` is empty or `isLoading` is true. `generate` fetches meals for `selected`, chooses one, loads its detail and updates the live status. `CategorySelector` also presents a visible error and retry button if loading categories fails.

### 2. Recipe content before the shopping-list action

**Steps**

1. Generate a recipe.
2. Read the recipe heading and cooking instructions.
3. Find the ingredient checklist and missing-ingredients action.

**Expected**

- The recipe title remains a clear focal point.
- Instructions precede ingredient checking and the missing-ingredients action in reading order.
- The action follows the checklist it affects.

**Static walkthrough result: PASS with a visual caveat. Live runtime: NOT RUN.** The recipe hero and method are in the main column before the sidebar in document order. The sidebar orders the ingredient checklist before its shopping-list section and action. On desktop, both columns can be visible at once, so the layout does not require users to read every instruction before seeing the sidebar. The recipe is presented first in reading order, but viewing is not gated.

### 3. Long instructions while the sidebar stays available

**Steps**

1. Use a recipe with instructions long enough to scroll the page.
2. Scroll the main page through the instructions.
3. Check that the right sidebar remains available and that its controls can be reached.

**Expected**

- The desktop sidebar stays sticky while the main page scrolls.
- Sidebar content can be scrolled if it exceeds the viewport.
- Mobile has one page scroll instead of a sticky, independently scrolling sidebar.

**Static walkthrough result: PASS with a scroll risk. Live runtime: NOT RUN.** Desktop CSS uses `position: sticky`, a viewport-based `max-height`, and `overflow-y: auto` on the sidebar. At widths up to 760px it switches to static positioning, removes the max height, and sets overflow to visible. The desktop sidebar therefore has its own scroll region alongside the page scroll; scroll gestures over the sidebar may be captured by that region. The mobile breakpoint removes that second scroll area.

### 4. Check ingredients and generate only the missing items

**Steps**

1. Generate a recipe with distinct ingredients.
2. Check two ingredients that are already available.
3. Activate “Make a list of missing ingredients.”

**Expected**

- Checked ingredients remain marked as available.
- The generated list contains only unchecked ingredients.
- A status message reports the list result.

**Static walkthrough result: PASS for distinct ingredient names. Live runtime: NOT RUN.** Checkbox state is kept in `checkedIngredients`; `generateShoppingList` filters out names in that set, writes the remaining ingredients into `shoppingList`, and updates the live status. The set is keyed by ingredient name, so duplicate names in a recipe would share checked state; that is a remaining edge case.

### 5. Retry recipe action location and behavior

**Steps**

1. Generate a recipe.
2. Locate “Try another recipe” beside the category selector.
3. Activate it and observe the loading and replacement recipe states.

**Expected**

- The action is grouped beside the category selector where the user chooses the next recipe category.
- It uses the currently selected category.
- It is disabled while loading and resets ingredient checks and the previous list when a new recipe loads.

**Static walkthrough result: PASS. Live runtime: NOT RUN.** The button is rendered beside the category selector after a recipe loads and calls the same `generate` handler. That handler uses the selected category, disables the action during loading, then clears checked ingredients and the previous shopping list after loading the new recipe.

### 6. Mobile reading order and scrolling

**Steps**

1. Open the recipe at a viewport 760px wide or narrower.
2. Scroll through instructions, sidebar checklist, and shopping-list controls.

**Expected**

- Instructions appear before the right-panel content in a single column.
- The retry action remains beside the category selector, and checklist/shopping controls remain reachable in one page scroll.
- The sidebar does not create a nested scroll area.

**Static walkthrough result: PASS. Live runtime: NOT RUN.** The responsive CSS switches the recipe content grid to one column and resets sidebar positioning, height limits, and overflow. The DOM order keeps the method before the sidebar. The ingredient list becomes one column at the narrowest breakpoint.

## Commands

- `npm run build` — **PASS** (`tsc -b` and Vite production build completed).
- `npm run lint` — **PASS** (ESLint reported no problems).
- Manual browser scenarios — **NOT RUN** (browser provider unavailable; the live app could not be opened for interaction).

## Usability judgment

The desktop arrangement is user-friendly for comparing long instructions with ingredient availability: recipe content stays in the main reading column while the checklist, list action, and retry control remain grouped in the sticky sidebar. Mobile avoids nested scrolling and restores a straightforward single-column sequence.

The main usability risk is the desktop sidebar’s independent scrolling next to the page scroll. Users can miss that the sidebar itself scrolls, and pointer or touch scrolling over it may move only the sidebar. A real user test should check whether its scroll affordance is clear and whether users can move between instructions and ingredients without losing their place. This risk was not assessed live in this run.
