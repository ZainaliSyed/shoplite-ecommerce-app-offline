# ShopLite verification

The 135 cases in ACCEPTANCE.md are a specification. A row below describes evidence for a group, not a blanket pass for every case.

| Cases | Evidence | Remaining checks |
| --- | --- | --- |
| TC-01–10 | ProductCard content and destination in navigation.test.tsx. Catalog open on iPhone 16 Pro and Pixel 8 Pro. Chrome width checks at 767 and 768. | Pull gesture, all failure and skeleton transitions |
| TC-11–19 | Combined category and name query, empty results and reset in navigation.test.tsx and Chrome | Indicator position after rotation and keyboard traversal |
| TC-20–28 | Detail route, invalid ID, add action in navigation.test.tsx. Chrome favourite and iOS Expo Go link | Physical pinch, pan limits, reset and focus restoration |
| TC-29–43 | business.test.ts and cart.test.tsx cover quantity limits, removal, totals, invalid lines and persistence. Chrome cart survived reload. | Rapid device input and abrupt termination |
| TC-44–54 | Persisted favourites and history eviction in business.test.ts. Chrome saved product and recent list | Device restart and all cross-screen transitions |
| TC-55–68 | Chrome address, review, simulated decline, retry and confirmation. Reducer transitions and save failure after approval in Jest | Device back gestures and international keyboard behavior |
| TC-69–80 | Adapter, stale cache, recovery, cancellation and write queue in business.test.ts. Live refresh failed and the bundle remained usable. | Actual reconnection and process death during hydration |
| TC-81–88 | Tab and route guards in navigation.test.tsx. Chrome direct URL and iOS Expo Go link | Installed custom scheme on both platforms, cold and warm |
| TC-89–100 | Width boundary in Chrome, reviewed CartScreen snapshot and detail-to-badge integration in Jest | VoiceOver, TalkBack, reduced motion, font scaling, keyboard, rotation and native list profiling |
| TC-101–115 | Request sharing, stale cancellation, normalized IDs, selectors, persistence, retry and payment tests. Initial web baseline below. | Timer boundaries, image reuse traces, independent render counts, lifecycle stress and full performance protocol |

## Automated results

- npm run check passed with 5 suites, 35 tests and 1 snapshot. The strict configuration covers source, mocks and tests.
- Expo production exports completed for Android, iOS and web. Native screenshots use Expo Go. No signed standalone build was verified.
- Screenshots show actual app renders. The catalog contact sheet shows all forty bundled WebP assets.

## UI refinement verification

TC-116–127 are Jest cases in photos.test.tsx and navigation.test.tsx. TC-128–135 passed in headless Chrome against the production web export. The test decodes every cached image and reloads a direct product URL and cart while offline. The updated Android and iOS export manifests each contain 40 WebP assets. An installed standalone native cold launch in airplane mode remains unverified.

Android Expo Go showed the refined grid. Quick add, cart navigation and swipe removal produced the Undo snackbar. The iOS simulator showed the headphone image and a chevron-only back control. Chrome also completed review, simulated decline, retry and confirmation. Physical pinch behavior and screen reader traversal still require manual checks.

## Initial web baseline (before UI refinement)

The production web export was served to isolated headless Chrome with intercepted catalog responses. Generate 40 and 1,000 records by cycling the bundled records, assigning unique string IDs, stock 100 and category Electronics. Skip remote image downloads. At 767 and 768 logical pixels compare the first two cards' horizontal positions. Both fixtures switched from one to two columns. At 768 pixels alternate the search value between headphones and empty for 30 events. Measure from before the input event through two requestAnimationFrame callbacks and take the nearest-rank p95. Results were 33.7 ms and 34.0 ms respectively. This is a single-run baseline. Repeat across devices with live assets and record cart timings, frame drops, network counts and retained subscriptions before making performance claims.
