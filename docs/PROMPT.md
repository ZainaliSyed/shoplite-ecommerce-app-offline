# Implementation prompt for shoplite-ecommerce-app-offline

Use this prompt when implementation is authorized. Keep the [plan](PLAN.md) and [architecture](ARCHITECTURE.md) with it.

---

Act as a senior React Native engineer with 10+ years of mobile engineering experience. Build **ShopLite**, a reviewer-ready Expo shopping app for iOS, Android and web. Use the existing **shoplite-ecommerce-app-offline** folder and that exact Expo slug. Preserve its planning documents and leave sibling projects untouched. Read docs/PLAN.md, docs/ARCHITECTURE.md and docs/ACCEPTANCE.md first. Treat all core requirements, B1–B8 and both additional tests as mandatory. Check the workspace before scaffolding and avoid creating a nested project.

Work in small, independently verifiable increments. Give a brief implementation sequence, then implement and test each vertical slice. Prioritize a complete shopping journey and straightforward code a reviewer can explain. Keep scope changes and unverified assumptions visible.

## Engineering contract

- Use Expo, strict TypeScript, Expo Router, Redux Toolkit, React Native StyleSheet, AsyncStorage, Jest and React Native Testing Library. Select mutually compatible dependencies and commit a single npm lockfile. Configure ESLint and Prettier, include their configuration in version control and expose lint, format check, typecheck and test scripts.
- Follow the feature structure and ownership rules in the architecture document. Keep routes thin, store data serializable, and network and storage operations outside components and reducers. Keep screen-only state local. Avoid speculative abstractions.
- Copy the user-supplied sample.json from Downloads into the catalog data directory at implementation time. Bundle the unmodified file so a clean clone is self-contained. Use https://mocki.io/v1/c53fb45e-5085-487a-afac-0295f62fb86e for bounded refresh. Do not depend on the endpoint for startup.
- Normalize external input from unknown values. Handle numeric or string IDs, imageUrl or image, missing metadata and failed images. Follow the plan's documented demo category, inventory and currency assumptions. Keep local demo values separate from API values.
- Load cached or bundled products offline. Persist favourites and cart independently. Handle incomplete hydration, corrupt storage, failed writes, stale data and retries as described in the architecture document.

## Architecture contract

Follow the [18 pattern responsibilities](ARCHITECTURE.md#pattern-responsibilities) and the runtime, catalog and checkout diagrams. Use feature-based modules, Clean Architecture dependency boundaries and unidirectional Redux data flow. Keep pure rules independent of React Native and infrastructure. Use the simplest function, hook or framework primitive that fulfills each responsibility. Avoid a separate class or package per pattern.

- **Data access (01–03, 17)** — Define the catalog repository contract in the feature model. Implement it with remote, bundled and cached sources. Isolate the source-selection strategy and product adapter. Decode the versioned normalized cache separately so stored cents survive a round trip. Prefer valid cached data, fall back to the bundle and revalidate in the background. Coordinate bootstrap, reconnect and manual refresh through a single in-flight request.
- **Presentation (04, 05, 08–11, 18)** — Compose route containers from reusable views and focused hook facades such as useCart. Pass ProductCard data and callbacks. Subscribe to narrow Redux selectors and dispose of connectivity observers. Provide store and theme at the root. Use route error boundaries with retry and safe navigation for render failures. Catch asynchronous and event-handler errors at their source.
- **Construction and lifetime (06, 07, 14)** — Wire dependencies once at the app root. Create the store with createAppStore(dependencies), injecting the repository and storage into thunks and listeners. Keep the instance stable across renders. Create fresh stores and fixtures per test. Inject mock payment into the checkout provider. Keep dependencies out of serializable Redux state.
- **Business state (12, 13, 15)** — Use pure Redux Toolkit reducers for the catalog, cart, favourites and history. Derive totals and filtered views through memoized selectors. Use listener middleware for ordered cart, favourite and history saves after hydration. Give the repository sole ownership of catalog cache writes. Keep calculations in integer cents.
- **Transitions (16)** — Model checkout and asynchronous catalog states with TypeScript discriminated unions. Use a checkout-scoped reducer and guarded transitions. Revalidate before each attempt, ignore duplicate or stale responses and keep the receipt after approval. Retry a failed cart save independently of payment. Keep effects outside reducers.

## Experience

1. Implement Products, Cart and Favourites bottom tabs with a root detail route. Support /product/{id} on web and myshoplite://product/{id} on native. Configure the scheme and document how to test cold and warm launches, browser reloads and invalid IDs.
2. Build one shared product grid with an image, name, formatted price and category per card. Use one column below 768 logical pixels and two from 768 onward. Add name search, clear search, no results, native pull-to-refresh and a visible refresh control for web.
3. Show full product details, stock, favourite toggle and Add to Cart. Enforce stock limits in the state transition as well as the controls. Reuse the product grid for saved items.
4. Provide itemized cart rows, increment, decrement, explicit removal, subtotal and grand total. Derive the badge from total units. Calculate money in integer cents.
5. Design consistent typography, spacing and interaction feedback using the brief's blue, indigo and light gray palette with accessible contrast. Include skeletons for blocking loads, meaningful empty states, recoverable errors and unobtrusive refresh feedback. Label every interactive control, expose selected and disabled states, support text scaling, visible web focus, Tab and Enter, VoiceOver and TalkBack.
6. Combine name search with scrollable category tabs and an animated active indicator. Add a persistent, deduplicated last-10 recently viewed list. Support pinch and pan on detail images with keyboard-accessible zoom and reset controls.
7. Build the full checkout stack from Cart through validated address, order summary and simulated payment to confirmation. Guard direct entry, repeat submission and stale stock. Keep addresses transient. Use no real payment data.
8. Serve the last validated catalog immediately, revalidate in the background and show stale status on failure. Retain cart and favourites across restarts. Implement memoization, fixed-row FlatList getItemLayout with an accessible dynamic-height fallback, and lazy image loading. Record performance observations.
9. Follow the interaction and recovery copy in docs/ACCEPTANCE.md. Respect reduced motion across all transitions. Implement and verify each B1–B8 acceptance case on all applicable platforms.

## Verification and handoff

Write the required ProductCard test for image, name, price and navigation using a real route test harness or an asserted destination. Exercise cart add, quantity changes, removal and recalculated totals in a separate test. Include a deterministic CartScreen snapshot and a detail-to-badge integration test. Test stock limits and mock external I/O deterministically.

Verify the architecture with focused tests alongside each feature.

- Round-trip a normalized price through cache. Exercise both source shapes, empty responses, malformed input, offline fallback and overlapping refresh triggers.
- Prove independent store instances, hydration before writes and correct ordering after rapid changes or a failed save.
- Exercise checkout validation, changed stock, duplicate confirmation, stale responses and a successful payment followed by a failed cart save. Assert that retrying storage never calls payment again.
- Simulate a route render failure and recovery. Test async error and retry separately. Check listener cleanup on remount.

Run type checking, lint, tests and available platform checks. Complete both checklists in docs/PLAN.md and docs/ACCEPTANCE.md. Keep unchecked items visible until supported by evidence. Report commands, results and any platform or accessibility checks that remain unverified. Never imply that a build check proves device behavior.

Provide a README with exact setup and run commands, design decisions, data assumptions, persistence behavior, security and performance trade-offs, test instructions and deep-link examples. Explain the implemented pattern choices through a product refresh and a checkout attempt. Keep the three diagrams consistent with shipped behavior. Include genuine screenshots or GIFs for the required flows where available. Prepare the source for handoff. Do not publish a repository, send an email or submit the assignment without explicit authorization.

## Required optimization work

Implement all [15 optimization decisions](PLAN.md#optimization-plan) and verify [TC-101 through TC-115](ACCEPTANCE.md#optimization-tests). Apply these throughout the feature work.

- **O01 · Debounce** — Delay live address validation 300 ms after the last edit. Validate immediately on submit. Keep local search instant.
- **O02 · Throttle** — Limit JS scroll-position bookkeeping to once per 100 ms. Capture the final offset on scroll end.
- **O03 · Request cancellation** — Abort obsolete catalog work with AbortController. Guard commits with a request generation ID.
- **O04 · Single-flight requests** — Share one in-flight catalog operation across launch, reconnect and refresh.
- **O05 · Normalized state** — Use createEntityAdapter with string IDs and stable catalog ordering.
- **O06 · Memoized selectors** — Use createSelector for filtered IDs, totals and saved lists.
- **O07 · Granular subscriptions** — Subscribe each card container to its product and saved status. Keep view props stable.
- **O08 · Optimistic updates** — Update cart and favourites synchronously after local validation. Expose unsaved changes.
- **O09 · Coalesced ordered writes** — Keep one active write and the latest pending snapshot per storage key. Flush critical changes immediately.
- **O10 · Stale-while-revalidate** — Render valid cache before refreshing. Fall back to bundled data and label stale results.
- **O11 · Backoff with jitter** — Bound transient catalog GET retries. Skip permanent failures and explicit cancellation.
- **O12 · Image caching and lazy loading** — Use expo-image with supported memory and disk caching, viewport-based loading and local fallback.
- **O13 · List virtualization** — Tune FlatList with measured row offsets, windowing and batch sizes. Allow dynamic heights.
- **O14 · Idempotent checkout** — Deduplicate mock submissions by attempt ID and consume a successful receipt once.
- **O15 · Profiling and regression checks** — Capture repeatable release measurements and compare with a recorded baseline.

Follow the repository cancellation, retry and persistence rules in [architecture](ARCHITECTURE.md#operation-lifetimes). Keep timers, promises and abort controllers outside Redux state. Inject timing and randomness for deterministic tests. Use immediate feedback for local search and cart controls. Keep UI-thread gestures independent of JS throttling.

Trace TC-01 through TC-115 to automated tests or manual evidence. Include a Performance & Optimization section in the README describing the problem, implementation, measurement method, baseline, results and trade-offs. Separate release timing from diagnostic profiling. Report missing evidence honestly.

## Strict TypeScript gate

Set "strict": true explicitly in tsconfig.json extending the Expo base. Include all application code, test helpers, mocks and tests. Author them in .ts or .tsx. Type navigation parameters, Redux hooks, repository contracts, component props and async results. Narrow unknown inputs at runtime. Reject explicit any, unchecked casts used to bypass validation and blanket type suppressions. Run npm run typecheck using tsc --noEmit and record the outcome. Preserve required JSON data and tool configuration formats.
