# shoplite-ecommerce-app-offline

**Planning only** · Product name **ShopLite** · [Implementation prompt](PROMPT.md) · [Architecture diagram](ARCHITECTURE.md)

Build one reliable shopping journey first. A shopper can open the app without a connection, search for headphones, inspect a product, save it, change the cart quantity, restart, and find the same selections. A direct product link must work before the shopper has visited the list.

The supplied email gives **3 January 2027 at 4 PM UAE time** as the deadline. Use that date for scheduling. The PDF describes an untimed exercise. The schedule below leaves the final two hours for submission issues.

## Scope and decisions

| Priority | Deliverable | Reason |
| --- | --- | --- |
| Required | Products, detail, cart, favourites, deep links, accessible interactions, loading and recovery states, two specified tests on a shared TypeScript codebase | Assignment acceptance criteria |
| Committed bonuses B1–B4 | Animated category tabs, persistent cart, three-step checkout and pinch zoom | Complete discovery and purchase flow |
| Committed bonuses B5–B8 | Last 10 viewed, offline cache, committed lint and formatting configuration, measured list optimizations | Reliable return visits and maintainable delivery |
| Additional tests | CartScreen snapshot and detail-to-badge integration | Cover both nice-to-have tests |

**Release gate** — Complete the [eight feature checks and test matrix](ACCEPTANCE.md) alongside the core checklist below. The order of work sets dependencies. All eight bonuses are required for this project.

Use **Expo Router** to make the route file and the public product path agree. Use **Redux Toolkit** for explicit, testable cart transitions and selectors shared by the badge and totals. Use **AsyncStorage** for non-sensitive snapshots. A single catalog read and refresh routine is enough for this dataset. Keep business rules in pure functions and use React Native StyleSheet for shared visual tokens and responsive layouts.

### Data decisions to review

- The supplied sample has 40 unique string IDs. Every record has only id, name, price, image and description. Preserve the original file. Normalize both documented shapes at one boundary.
- The brief reports an API 404 and image failures for IDs 16, 20 and 32. Treat these as failure scenarios. The local file is an allowed source. No live service is required to demonstrate the app.
- For the bundled catalog, prepare a small, documented fixture keyed by ID with curated categories and explicitly simulated stock, including zero and low quantities. Show a visible demo inventory notice. Never guess stock for an unfamiliar API item. Omit absent ratings. Use USD as a configurable demo assumption because the sample specifies no currency.
- Offline scope covers browsing after the app or web bundle loads. Ship local image placeholders. Remote photography and a first visit to an uncached website require connectivity. A web service worker is outside this plan.

## Delivery sequence

| UAE target | Work | Exit check |
| --- | --- | --- |
| Dec 31 · Foundation | Configure the Expo project in this folder, strict TypeScript, routes, theme, Jest, lint and formatting (B7). Check native gesture compatibility and prototype checkout routing. Verify the web and native launch paths early. | Three tabs render. A direct product URL resolves to the detail route. |
| Jan 1 · Catalog | Validate both data formats, prepare demo metadata, hydrate storage, implement refresh, search, shared grid, filters, detail, zoom and recent history (B1, B4–B6). Build the virtualized list with B8 in mind. Write adapter and ProductCard tests alongside the features. | Offline cold start shows all 40 items. Search, broken images, unknown IDs and refresh failure are recoverable. |
| Jan 2 · Shopping | Add favourite toggling, cart controls, derived badge and totals, persistence and recovery. Finish B2 and B3 including address, review and mock confirmation. Add the snapshot and integration tests. Profile and tune lists (B8). | Restart retains both selections. Zero stock, quantity limits and repeated taps behave predictably. Successful checkout clears the cart once. |
| Jan 3 · By noon | Run type, lint and test checks. Exercise iOS, Android and web, including links, screen readers and keyboard. Retest all eight bonuses and resolve regressions. | Record actual results by platform and flag untested cases. |
| Jan 3 · By 2 PM | Check clean installation, finish README, capture screenshots or GIFs and prepare a ZIP or repository for review. | A reviewer can install, run, test and reproduce links from the README alone. |

This is a target schedule. A missed gate stays open and must be reported. Capture evidence during each phase, especially for native gestures and links. If time is tight, freeze unrelated enhancements and report remaining risks.

## Acceptance checklist

- [ ] On iOS, Android and web, verify tabs, back navigation, empty favourites, empty cart, loading skeletons, storage errors and retry.
- [ ] Check both grids at 767 and 768 logical pixels and after resizing. Expect one column below 768 and two at or above it. Confirm long names and larger text remain readable.
- [ ] Search by trimmed, case-insensitive name. Clear a no-results search. Pull to refresh on native and activate refresh by keyboard on web. A failed refresh keeps the last usable grid visible.
- [ ] Open /product/1 on web by paste and reload. Open myshoplite://product/1 in installed native builds from cold and warm states. Check invalid IDs and a return path to Products without prior history.
- [ ] Detail shows image, full description, name, price, category, stock status, favourite toggle and cart action. Saved products use the same cards and open the same route.
- [ ] With sample stock available, add two units of item 1 and one of item 2. Expect badge 3 and USD 319.97. Remove item 2 and expect badge 2 and USD 119.98. Subtotal equals grand total because no taxes or fees are specified.
- [ ] Restart offline, test a corrupt snapshot, simulate a failed save, verify retry, and confirm a delayed storage read cannot erase a new action.
- [ ] Verify focus order, visible focus, Enter activation, VoiceOver and TalkBack announcements, selected states, descriptive labels and disabled controls. Use text alongside color for stock and errors.
- [ ] Jest and React Native Testing Library cover ProductCard rendering and navigation. Cart reducer and selector tests cover add, adjust, remove and totals. Record passing output before marking complete.
- [ ] README includes npm install, npm run ios, npm run android, npm run web, test commands, technical decisions, performance, security, data assumptions and limitations. Capture list, detail, cart, favourites, wide web layout and deep-link evidence. Keep commits focused. Prefer a public GitHub repository with clean history or supply the full source ZIP. Track receipt confirmation and submission separately. Publishing and emailing require separate instructions.

## Optimization plan

All 15 optimizations are committed scope alongside B1–B8. Each row links implementation intent to a numbered [verification case](ACCEPTANCE.md#optimization-tests). Timing values are initial tuning choices. Record any changes and supporting measurements.

| ID | Optimization | Decision | Test |
| --- | --- | --- | --- |
| O01 | Debounce | Delay live address validation 300 ms after the last edit. Validate immediately on submit. Keep local search instant. | TC-101 |
| O02 | Throttle | Limit JS scroll-position bookkeeping to once per 100 ms. Capture the final offset on scroll end. | TC-102 |
| O03 | Request cancellation | Abort obsolete catalog work with AbortController. Guard commits with a request generation ID. | TC-103 |
| O04 | Single-flight requests | Share one in-flight catalog operation across launch, reconnect and refresh. | TC-104 |
| O05 | Normalized state | Use createEntityAdapter with string IDs and stable catalog ordering. | TC-105 |
| O06 | Memoized selectors | Use createSelector for filtered IDs, totals and saved lists. | TC-106 |
| O07 | Granular subscriptions | Subscribe each card container to its product and saved status. Keep view props stable. | TC-107 |
| O08 | Optimistic updates | Update cart and favourites synchronously after local validation. Expose unsaved changes. | TC-108 |
| O09 | Coalesced ordered writes | Keep one active write and the latest pending snapshot per storage key. Flush critical changes immediately. | TC-109 |
| O10 | Stale-while-revalidate | Render valid cache before refreshing. Fall back to bundled data and label stale results. | TC-110 |
| O11 | Backoff with jitter | Bound transient catalog GET retries. Skip permanent failures and explicit cancellation. | TC-111 |
| O12 | Image caching and lazy loading | Use expo-image with supported memory and disk caching, viewport-based loading and local fallback. | TC-112 |
| O13 | List virtualization | Tune FlatList with measured row offsets, windowing and batch sizes. Allow dynamic heights. | TC-113 |
| O14 | Idempotent checkout | Deduplicate mock submissions by attempt ID and consume a successful receipt once. | TC-114 |
| O15 | Profiling and regression checks | Capture repeatable release measurements and compare with a recorded baseline. | TC-115 |

**Delivery order** — Establish O15 fixtures and baseline procedures during foundation. Implement O02–O07 and O10–O13 with the catalog. Implement O01, O08, O09 and O14 with shopping and checkout. Repeat O15 before handoff. Keep results pending until recorded.

**Performance goals** — On a named 60 Hz reference device aim for smooth 60 FPS scrolling and under 100 ms from input to visible local search or cart feedback for the 40-item fixture. Report dropped frames and p95 interaction latency. Run the 1,000-item fixture separately to identify scaling issues. Treat duplicate requests, duplicate approvals, stale overwrites and leaked subscriptions as correctness failures.

## Strict TypeScript release gate

Use .ts and .tsx for all authored application and test code, including mocks and helpers. Extend the Expo TypeScript base with "strict": true. Include source and tests in type checking. Require npm run typecheck (tsc --noEmit) to exit successfully. Keep JSON data and tool-specific configuration in their required formats.
