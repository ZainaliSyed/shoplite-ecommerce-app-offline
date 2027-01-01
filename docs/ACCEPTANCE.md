# ShopLite verification and handoff

[Core checklist and schedule](PLAN.md) · [Architecture](ARCHITECTURE.md) · [Implementation prompt](PROMPT.md)

All checks are pending implementation. For each applicable platform record the build, device or browser, result and evidence. An untested case stays open. The original assignment calls B1–B8 bonuses. All eight are committed to this project.

## Feature acceptance

### B1 · Animated category filter tabs

- [ ] Start on All. Switch between categories by touch, click and keyboard. The indicator tracks the selected tab’s width and position, including after rotation. Expose selected state and keep the active tab visible. With reduced motion, move immediately.
- [ ] Verify the intersection of category and search, zero results and clearing both filters. Check that an unavailable category resets on refresh.

### B2 · Persistent shopping cart

- [ ] Add multiple items, change quantities rapidly and remove one. Force-close after saving, reopen offline and reload web. Verify quantities, badge and totals reflect the last edit. Repeat with an empty cart.
- [ ] Simulate invalid JSON and a failed write. Recover each storage key independently. Retry the latest change without resetting favourites or history. Check stock and price changes on refresh.

### B3 · Checkout and mock payment

- [ ] Disable checkout for an empty or invalid cart. Validate recipient, address line, city and country. Support optional apartment, region and country-appropriate postal code. Trim whitespace, accept international names, focus the first invalid field and announce errors.
- [ ] Review address, products, quantities, unit prices, line amounts, subtotal and grand total. Edit the address without losing the draft. Use explicitly labelled mock payment, including a local failure scenario and retry. Never request real card details.
- [ ] Double-tap confirmation, simulate changed inventory and attempt direct route access. Failure retains the cart. Success shows a mock reference and paid amount, clears purchased items once and prevents back-navigation from resubmitting. Restart to confirm the cleared cart. Keep the entire simulation usable offline.

### B4 · Detail image zoom

- [ ] Pinch to zoom and pan within bounds on touch devices. Verify zoom in, zoom out, reset and close by keyboard and pointer on web. Restore focus on close. Reset zoom between products. Preserve page scrolling outside the viewer and disable zoom on broken images.

### B5 · Recently viewed

- [ ] Show a horizontal list on Products after a valid visit. Open IDs 1 through 11. Expect 11 through 2 in descending order. Revisit 5 and verify it moves to the front once. Test valid deep links, invalid IDs and restart with AsyncStorage. Each item reopens its detail screen.

### B6 · Offline catalog

- [ ] First offline app launch uses the bundled 40 items. Simulate a successful API response different from the bundle, restart disconnected and confirm cached data wins. Display stale status and last successful refresh time. Allow retry and refresh on reconnect.
- [ ] Exercise 404, timeout, malformed payload, empty list, damaged cache and image failures for IDs 16, 20 and 32 using deterministic fixtures. Never replace valid cached data with an invalid response. Show image placeholders and distinguish source failures from connectivity failures.

### B7 · Repository quality

- [ ] Commit ESLint and Prettier configurations, package scripts, strict tsconfig and npm lockfile. Verify npm install from a clean checkout. Record results of npm run lint, npm run format:check, npm run typecheck and npm test. Check the source archive includes configuration files and excludes secrets, dependencies and build outputs.

### B8 · Rendering performance

- [ ] Profile repeated search, favourite toggles, cart edits and scrolling with the supplied data and an expanded local fixture. Record before/after render counts or timings. Verify stable keys, memoized ProductCard, stable callbacks and selectors avoid unrelated card updates.
- [ ] Verify FlatList getItemLayout offsets for first, middle and last rows at both column counts and for the history rail. Test resized windows and larger fonts for clipping or blank gaps. Verify lazy images load near the viewport and reuse cached content where available.

## Design and accessibility

Use the brief’s palette as starting tokens. Primary #007AFF, secondary #5856D6, background #F2F2F7, success #34C759 and error #FF3B30. Adjust foreground and action shades for contrast. Use rounded cards, generous spacing and prominent prices. Reserve motion for feedback. Respect reduced motion and device haptic preferences.

- [ ] Give every interactive control an accessibilityLabel and appropriate role, state and keyboard behavior. Verify visible focus, Tab, Enter, VoiceOver and TalkBack. Hide decorative emoji from assistive technology and announce meaningful status changes.
- [ ] Provide skeletons for initial reads, inline pending indicators for refresh, saves and payment, empty states for empty collections and recoverable errors for each operation. Never hide usable data during a refresh.
- [ ] Verify favourite and badge animations, subtle native haptics where supported, and a confirmation animation. Provide equivalent text feedback without animation.

| State | Example copy | Action |
| --- | --- | --- |
| Search | 🔎 No matches for “Sneakers”. Try a shorter name. | Show all products or select a relevant available suggestion |
| Cart | 🛒 Your cart is empty. Find something you like. | Browse products |
| Favourites | 💝 No favourites yet. Tap a heart to save a product. | Explore products |
| Offline cache | 📡 You’re offline. Showing saved products. | Retry |
| Refresh failed | ⚠️ Couldn’t refresh products. Your current list is still available. | Try again |
| Confirmation | 🎉 Demo order confirmed. No payment was taken. | Continue shopping |

## Test and submission evidence

- [ ] Pass both required Jest suites. ProductCard must render the image, name, category and formatted price and open the correct product on press. Cart actions must cover add, increment, decrement, removal, badge and recomputed totals.
- [ ] Pass a stable CartScreen snapshot and a detail-to-cart integration test that verifies badge increment. Include automated cases for the adapter, filters, persistence, offline fallback, history eviction, address validation and duplicate submission.
- [ ] Run the [core checklist](PLAN.md#acceptance-checklist) across iOS, Android and web. Capture screenshots or GIFs of Products, detail, Cart, Favourites, responsive web and deep links. Include a short demonstration of the eight bonuses.
- [ ] Document setup, test commands and actual results, architectural trade-offs, storage schema, security, performance, accessibility, data assumptions and known limitations. Explain native scheme setup and web reload handling. Provide clean source history or a complete ZIP and supporting docs.
- [ ] Track the email receipt confirmation and final delivery by 3 January 2027 at 4 PM UAE time separately. Sending, publishing and submitting require explicit authorization.

## Optimization tests

Each case verifies the corresponding [plan decision](PLAN.md#optimization-plan). Use fake timers, controllable promises, injected network and storage fakes for deterministic checks. Use device or browser traces for rendering, images, lifecycle and performance. All cases are pending.

| Case | Decision | Scenario and expected result |
| --- | --- | --- |
| TC-101 | O01 · Debounce | Use fake timers for three quick edits. Expect one validation at 300 ms, immediate submit validation and no delayed callback after unmount. |
| TC-102 | O02 · Throttle | Simulate 60 events in a second. Check bounded periodic updates, exact final offset and cleanup. Confirm scrolling and gesture animations remain smooth. |
| TC-103 | O03 · Request cancellation | Cancel during fetch and retry delay. Resolve a late response after a newer success. Neither cache nor UI regresses and cancellation shows no error. |
| TC-104 | O04 · Single-flight requests | Trigger all three concurrently. Count one GET, detach one consumer and confirm others receive the result. Verify a new request works after rejection. |
| TC-105 | O05 · Normalized state | Load mixed ID types, reject duplicate normalized IDs, refresh a changed price and verify lookup, order and removal of absent products. |
| TC-106 | O06 · Memoized selectors | Check reference equality and recomputation counts after unrelated actions. Change a relevant price or filter and verify the new result. |
| TC-107 | O07 · Granular subscriptions | Profile toggling one favourite in Products. Unaffected visible cards should not commit another render. Verify badge updates independently. |
| TC-108 | O08 · Optimistic updates | Hold storage writes pending, then reject. Verify immediate UI, visible retry, retained state and successful recovery without duplicating actions. |
| TC-109 | O09 · Coalesced ordered writes | Hold write 1 while quantities 2–6 arrive. Only 6 follows 1. Check independent keys, failed-write retry, background flush and checkout clearing behind a pending write. |
| TC-110 | O10 · Stale-while-revalidate | Delay the GET. Verify saved items appear first, success replaces them and failure retains them with timestamp and retry. Test cold offline launch separately. |
| TC-111 | O11 · Backoff with jitter | Inject clock and randomness. Verify retry windows and cap for timeouts and 503, zero retries on 404 or bad data, and cancellation while waiting. |
| TC-112 | O12 · Image caching and lazy loading | Trace cold and warm scrolling. Verify distant images wait, cacheable images are reused, recycled cards show the correct product and broken URLs show placeholders. |
| TC-113 | O13 · List virtualization | Scroll 1,000 products, jump to last row and resize at 767 and 768 px. Verify bounded mounts, accurate offsets, no persistent gaps and readable scaled text. |
| TC-114 | O14 · Idempotent checkout | Double-submit, replay approval and fail the cart save. Expect one mock charge, receipt and cart clear. Retrying persistence never repeats payment. |
| TC-115 | O15 · Profiling and regression checks | Repeat search, scroll, cart edits and navigation on both fixtures. Report timings, frame drops, renders, writes, requests and remaining subscriptions against baseline. |

### Measurement procedure

1. Record commit, platform, device, OS or browser, refresh rate, fixture size, cache state and build configuration. Use the supplied 40 products and a deterministic 1,000-product fixture with unique IDs.
2. Capture a baseline before tuning. Repeat the same scripted journey after changes with consistent cache conditions. Use three runs and at least 30 interactions per latency metric. Separate cold and warm image results.
3. Measure input to presented frame in release builds. Report p95 search and cart latency, scroll frame drops and baseline deltas. Use profiling builds separately for React commit counts. Check subscriptions return to baseline after repeated mount and unmount cycles.
4. Compare with the plan goals. Investigate regressions, record trade-offs and rerun after fixes. Attach evidence by case ID. If no baseline exists, record the first measurement as a baseline without claiming improvement.

### Type safety verification

- [ ] Inspect the effective TypeScript configuration with tsc --showConfig. Confirm strict mode, no disabled strict checks and coverage of source, mocks and tests. Check authored file extensions, lint for explicit any and review suppressions.
- [ ] Record a successful npm run typecheck (tsc --noEmit) on a clean installation. A passing Jest run alone does not verify types.

## Core scenario register

Use the feature checks above for detailed setup. Run logic and component checks in Jest, navigation and persistence flows with integration tests, and platform interactions on devices and web. Record platform-specific evidence separately.

### Catalog

- [ ] TC-01 · Valid response displays products
- [ ] TC-02 · Card shows image, name, price and category
- [ ] TC-03 · Initial load shows skeletons
- [ ] TC-04 · Valid empty catalog shows empty state
- [ ] TC-05 · Failed refresh preserves available data
- [ ] TC-06 · Retry restores results
- [ ] TC-07 · Pull-to-refresh updates products
- [ ] TC-08 · Broken image shows fallback
- [ ] TC-09 · Card press opens correct ID
- [ ] TC-10 · Both grids follow width breakpoint

### Discovery

- [ ] TC-11 · Name query finds matching products
- [ ] TC-12 · Mixed case gives identical results
- [ ] TC-13 · Surrounding spaces are ignored
- [ ] TC-14 · Unmatched query offers recovery actions
- [ ] TC-15 · Clearing query restores category results
- [ ] TC-16 · Selected category limits results
- [ ] TC-17 · Search and category use intersection
- [ ] TC-18 · All removes category restriction
- [ ] TC-19 · Indicator follows selected tab and respects reduced motion

### Detail

- [ ] TC-20 · All product fields render
- [ ] TC-21 · Stock label matches quantity
- [ ] TC-22 · Unavailable stock disables adding
- [ ] TC-23 · Invalid ID offers safe return
- [ ] TC-24 · Add increases cart quantity
- [ ] TC-25 · Heart toggles saved status
- [ ] TC-26 · Pinch zooms within bounds
- [ ] TC-27 · Closing resets zoom
- [ ] TC-28 · Missing metadata uses documented fallbacks

### Cart

- [ ] TC-29 · First add creates one line
- [ ] TC-30 · Repeated add increments a single line
- [ ] TC-31 · Distinct products retain separate quantities
- [ ] TC-32 · Increment adds one
- [ ] TC-33 · Decrement subtracts one
- [ ] TC-34 · Remove deletes line
- [ ] TC-35 · Quantity never becomes negative
- [ ] TC-36 · Stock ceiling holds
- [ ] TC-37 · Subtotal sums line amounts
- [ ] TC-38 · Grand total matches specified fees
- [ ] TC-39 · Badge sums units
- [ ] TC-40 · Last removal shows empty state
- [ ] TC-41 · Rapid taps preserve valid updates
- [ ] TC-42 · Decimal calculations match integer cents
- [ ] TC-43 · Restart restores cart

### Saved products and history

- [ ] TC-44 · Save adds favourite
- [ ] TC-45 · Unsave removes favourite
- [ ] TC-46 · Repeated save creates no duplicate
- [ ] TC-47 · Restart retains favourites
- [ ] TC-48 · Empty favourites offers discovery
- [ ] TC-49 · Heart state agrees across screens
- [ ] TC-50 · Visit adds recent product
- [ ] TC-51 · Eleventh distinct visit evicts oldest
- [ ] TC-52 · Revisit moves item to front
- [ ] TC-53 · Repeated visits keep one entry
- [ ] TC-54 · Restart restores recent order

### Checkout

- [ ] TC-55 · Empty cart cannot proceed
- [ ] TC-56 · Required fields report errors
- [ ] TC-57 · Whitespace alone fails validation
- [ ] TC-58 · Inline errors identify invalid fields
- [ ] TC-59 · Valid address opens review
- [ ] TC-60 · Review matches cart and totals
- [ ] TC-61 · Back retains address
- [ ] TC-62 · Approved mock payment succeeds
- [ ] TC-63 · Decline retains retry option
- [ ] TC-64 · Repeated submit starts one attempt
- [ ] TC-65 · Confirmation shows reference and amount
- [ ] TC-66 · Success clears purchased lines
- [ ] TC-67 · Failure preserves cart
- [ ] TC-68 · Changed stock blocks stale submission

### Offline and storage

- [ ] TC-69 · Offline first launch uses bundle
- [ ] TC-70 · Success caches catalog
- [ ] TC-71 · Offline restart uses cache
- [ ] TC-72 · Offline banner reflects connectivity
- [ ] TC-73 · Reconnect refreshes catalog
- [ ] TC-74 · Corrupt key recovers independently
- [ ] TC-75 · Write failure offers retry
- [ ] TC-76 · Timeout ends in recoverable state
- [ ] TC-77 · Malformed response rejected
- [ ] TC-78 · Bad response preserves last good cache
- [ ] TC-79 · Hydration cannot erase new edits
- [ ] TC-80 · Both input shapes normalize consistently

### Navigation

- [ ] TC-81 · All three tabs open
- [ ] TC-82 · myshoplite://product/1 opens item 1
- [ ] TC-83 · /product/1 opens item 1
- [ ] TC-84 · Invalid link offers recovery
- [ ] TC-85 · Cold link waits for hydration
- [ ] TC-86 · Warm link changes detail
- [ ] TC-87 · Web reload retains detail
- [ ] TC-88 · Back and checkout guards prevent invalid routes

### Accessibility and performance

- [ ] TC-89 · Controls expose meaningful labels
- [ ] TC-90 · VoiceOver and TalkBack announce states
- [ ] TC-91 · Keyboard focus and Enter work
- [ ] TC-92 · Reduced motion suppresses nonessential animations
- [ ] TC-93 · 767 px shows one column and 768 px two
- [ ] TC-94 · Rotation recalculates grid
- [ ] TC-95 · Large text remains readable
- [ ] TC-96 · Offscreen images load lazily
- [ ] TC-97 · Unrelated cards avoid extra commits
- [ ] TC-98 · FlatList offsets match rows
- [ ] TC-99 · CartScreen matches reviewed snapshot
- [ ] TC-100 · Detail add increments tab badge

## UI refinement and offline assets

Run npm run check for TC-116–127 and npm run test:web for TC-128–135. Results are recorded in [verification](VERIFICATION.md).

| ID | Expected result |
| --- | --- |
| TC-116 | All 40 products retain their supplied image URLs. |
| TC-117 | Loading skeleton disappears on success and resets on URL changes. |
| TC-118 | An unrelated API product retains its remote URL. Missing sources use fallback handling. |
| TC-119 | The local header says Demo inventory with no retry message. |
| TC-120 | Quick add changes the cart from the grid. |
| TC-121 | Quick add is disabled when stock is zero. |
| TC-122 | The maximum quantity disables further additions. |
| TC-123 | Detail quantity selection respects stock and adds that quantity. |
| TC-124 | The bin removes a line and Undo restores it. Also verify native swipe removal. |
| TC-125 | Reduced motion preserves favourite behavior. |
| TC-126 | The clear icon resets the search. |
| TC-127 | A load error displays the local fallback. |
| TC-128 | The service worker caches a requested sample image. |
| TC-129 | A direct detail page reloads offline with a visible image. |
| TC-130 | Offline zoom opens, enlarges, resets and closes. |
| TC-131 | The purchase action stays in place during detail scrolling. |
| TC-132 | The cart and photo persist after offline reload. |
| TC-133 | Checkout remains visible and returns after removal and Undo. |
| TC-134 | Saved products show an image offline. |
| TC-135 | History and grid remain usable offline. Uncached detail shows a placeholder with zoom disabled. |

## Accessibility regression checks

Run npm run check for TC-136–139 and npm run test:web for TC-140–145.

| Case | Expected result |
| --- | --- |
| TC-136 | A product link describes name, category, price, stock and destination. |
| TC-137 | Audio becomes selected and All loses selection. |
| TC-138 | Saving and removing a favourite updates the control and announces the item. |
| TC-139 | Quick add announces quantity and the cart label switches from singular to plural. |
| TC-140 | Tab reaches a category and product link with visible focus. Enter activates each. |
| TC-141 | Escape dismisses zoom and returns focus to its trigger. |
| TC-142 | Saving a product exposes the pressed state and updates the polite live region. |
| TC-143 | A recently viewed item opens from the keyboard. |
| TC-144 | Each required input exposes invalid state and references its own validation message. |
| TC-145 | With reduced motion requested, a keyboard user can complete checkout and return to shopping. |
