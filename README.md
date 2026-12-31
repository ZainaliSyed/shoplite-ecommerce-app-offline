# ShopLite

A React Native and Expo shopping demo for iOS, Android and web. Browse a local catalog, search by name, filter by category, save products, adjust a cart and simulate checkout. No account, credentials or payment provider are required.

[Products](docs/screenshots/products.png) · [Tablet web](docs/screenshots/web.png) · [Detail](docs/screenshots/detail.png) · [Favourites](docs/screenshots/favourites.png) · [Cart](docs/screenshots/cart.png) · [Review](docs/screenshots/review.png) · [Confirmation](docs/screenshots/confirmation.png)

## Run locally

Use Node 22 and npm 10. Development used Node 22.17.1 and Expo SDK 54.

```sh
npm install
npm run web
```

Run one of the following for a native client. Use an SDK 54 compatible Expo Go installation, Xcode and an iOS simulator on macOS, or an Android SDK and emulator.

```sh
npm run ios
npm run android
```

Use npm ci to reproduce the lockfile. To register the custom scheme, build the native app with npx expo run:ios or npx expo run:android. Expo Go uses its own scheme. Generated native directories are ignored.

## Try the shopping journey

1. Search for Headphones and select Audio. Clear filters or try an unknown name to see [search recovery](docs/screenshots/search.png). Open a product, zoom its image, save it and add it to the cart. Revisit Products to see up to ten recent items.
2. Restart or reload. Check the saved product, badge and quantities. Two Wireless Headphones total $119.98. Shipping and taxes are not simulated.
3. Choose Checkout. Use fictional details, such as Alex Demo, 12 Example Street, Dubai, UAE. Review the order. Enable Simulate decline, confirm, then disable it and retry. Success clears the cart. No real order, address transmission or charge occurs.
4. For offline testing, load the app first. Disconnect, relaunch a bundled native build or keep the loaded web page open. A development client needs Metro to download its bundle. There is no web service worker for offline navigation.

## Deep links

Open /product/1 directly on the web server and reload. Configure single-page hosting to fall back to index.html. Test cold and warm native launches after installing a native build.

```sh
xcrun simctl openurl booted "myshoplite://product/1"
adb shell am start -a android.intent.action.VIEW -d "myshoplite://product/1"
```

For Expo Go use the Metro URL with /--/product/2 appended, for example exp://127.0.0.1:8081/--/product/2 on an iOS simulator. [iOS product link](docs/screenshots/ios-link.png) · [Android catalog](docs/screenshots/android.png)

## Technical decisions

- Expo Router owns the root stack, tab bar and checkout stack. React Native StyleSheet and navigation theme tokens provide shared presentation. The grid changes column count at 768 logical pixels.
- Redux Toolkit keeps product entities, quantities, favourites, history and sync status in one store per application root. The injected catalog source and storage port allow tests without network access. Selectors calculate totals in integer cents and exclude invalid lines. Checkout is blocked until all lines are valid.
- Zod validates catalog inputs and persisted snapshots. The sample has 40 string IDs, remote Picsum images and no inventory or category metadata. Photos may be unrelated to product names. Bundled categories and stock are demo data. Item 3 is unavailable, item 4 has two units and all other bundled items have twelve. Prices assume USD. Unknown API stock disables purchase.
- The app tries the supplied Mocki endpoint in the background. If it fails, use the last valid cached response or the bundled sample. Assets may be unavailable offline. A valid empty response represents an empty catalog. Refreshes share one request and retry transient errors with bounded jitter.
- AsyncStorage keys use the shoplite.v1 prefix with cart, favourites, history and catalog suffixes. Reads recover independently. Listener middleware serializes and coalesces user changes. Storage errors offer retry. Abrupt termination can interrupt pending saves.
- React Hook Form and Zod validate addresses. The checkout provider keeps personal data in memory only. A reducer guards payment transitions and ignores stale results. The lock is session-local. A production payment system would need server-side inventory checks and idempotency.

## Performance & Optimization

FlatList virtualizes grid rows and recent items. Fixed-size rows use getItemLayout with header offsets. Larger text and longer names use measured rows. Memoized cards subscribe to individual entities. expo-image caches images when supported. Scroll callbacks are throttled and live address validation waits 300 ms. Search stays immediate.

The first headless Chrome production-export baseline used 30 alternating search events with two animation frames after each input. The 95th percentile was 33.7 ms at 40 items and 34.0 ms at 1,000 items. These figures include frame scheduling and exclude remote image loading. They do not establish physical-device latency or an improvement over a previous version. See [verification notes](docs/VERIFICATION.md).

## Quality checks

```sh
npm run check
npm run typecheck
npm run lint
npm run format:check
npm test
npx expo export --platform all
```

The combined check runs strict TypeScript, ESLint, Prettier and Jest. Tests use React Native Testing Library, Expo Router, isolated Redux stores and deterministic I/O. Run npm run format to format authored code. The supplied JSON and planning documents are preserved.

[Design and diagrams](docs/ARCHITECTURE.md) · [Test scenarios](docs/ACCEPTANCE.md) · [Verification status](docs/VERIFICATION.md)
