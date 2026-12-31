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
