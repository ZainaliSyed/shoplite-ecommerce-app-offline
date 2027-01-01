# ShopLite

[![ShopLite CI](https://github.com/ZainaliSyed/shoplite-ecommerce-app-offline/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ZainaliSyed/shoplite-ecommerce-app-offline/actions/workflows/ci.yml)
![React Native 0.81](https://img.shields.io/badge/React_Native-0.81-155B77?logo=react)
![Expo SDK 54](https://img.shields.io/badge/Expo-SDK_54-111827?logo=expo)
![Strict TypeScript](https://img.shields.io/badge/TypeScript-strict-23579B?logo=typescript&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux-Toolkit-6841A5?logo=redux&logoColor=white)

![ShopLite catalog and shopping cart](docs/social-preview.jpg)

Browse 40 sample products, save favourites and complete a mock checkout. ShopLite keeps the catalog and cart available offline across iOS, Android and web.

[Quick start](#run-locally) · [Architecture](#architecture) · [Verification](docs/VERIFICATION.md) · [Changelog](CHANGELOG.md) · [Releases](https://github.com/ZainaliSyed/shoplite-ecommerce-app-offline/releases)

## Shopping flow

| Products                                  | Details                                         | Cart                               | Favourites                                         |
| ----------------------------------------- | ----------------------------------------------- | ---------------------------------- | -------------------------------------------------- |
| ![Catalog](docs/screenshots/products.png) | ![Product details](docs/screenshots/detail.png) | ![Cart](docs/screenshots/cart.png) | ![Saved products](docs/screenshots/favourites.png) |

The catalog switches to two columns at 768 logical pixels. The web preview below uses a 1100 px viewport.

![Two-column web catalog](docs/screenshots/web.png)

[Image zoom](docs/screenshots/zoom.png) · [Order review](docs/screenshots/review.png) · [Confirmation](docs/screenshots/confirmation.png)

## Feature checklist

- [x] Search, responsive product cards, stock limits and cart totals
- [x] Animated category tabs and pinch-to-zoom images
- [x] Persistent cart, favourites and ten recently viewed products
- [x] Cached catalog, offline image fallback and pull-to-refresh
- [x] Address validation, order review and mock payment
- [x] Native and web deep links, accessible labels and keyboard checkout
- [x] Memoized selectors, virtualized lists, conditional getItemLayout and lazy image loading
- [x] Strict TypeScript, ESLint, Prettier and 41 Jest tests

## Run locally

Use Node 22.17 or later in the Node 22 line and npm 10. Development used Node 22.17.1 and Expo SDK 54.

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
4. For offline testing use a bundled native build or run npm run build:web and serve dist at the site root over HTTPS or localhost. Allow the first online visit to finish installing the service worker before disconnecting. Cached navigation, previously cached images, fonts and scripts then work on reload until site data is cleared or evicted. Development mode needs Metro.

### Product images and offline use

All 40 sample products use their original image URLs from src/features/catalog/data/sample.json. Picsum serves generic photographs that may differ from the product descriptions. The catalog, recent items, favourites, cart, checkout and detail viewer share a fixed-size loading skeleton and an accessible fallback icon. Details also show “Image unavailable” when loading fails. Zoom becomes available once the image loads.

Native builds use expo-image memory and disk caching. On the production web build, wait for service worker activation and browse online to populate the image cache. Revisit a product offline to check its cached photo. An uncached or evicted image uses the placeholder. Catalog data and cart actions remain available independently of image downloads.

Run npm run test:web with Node 22.17+ and Chrome installed for the production offline checks. This command builds the site, serves it on a temporary loopback port, tests with an isolated browser and closes the server. The service worker caches the static export and Picsum images on demand. The catalog and user selections use separate storage. A hosting provider must route initial deep links to index.html and serve sw.js as JavaScript.

## Deep links

Open /product/1 directly on the web server and reload. Configure single-page hosting to fall back to index.html. The installed release checks opened [Bluetooth Speaker on iOS](docs/screenshots/ios-link.png) and [Smartwatch Pro on Android](docs/screenshots/android-link.png). Repeat the following commands with the app stopped and again while it is running.

```sh
xcrun simctl openurl booted "myshoplite://product/5"
adb shell am start -a android.intent.action.VIEW -d "myshoplite://product/2"
```

For Expo Go use the Metro URL with /--/product/2 appended, for example exp://127.0.0.1:8081/--/product/2 on an iOS simulator. [Android catalog](docs/screenshots/android.png)

## Architecture

```mermaid
flowchart TD
    Routes[Expo Router] --> Screens[Catalog, favourites and cart]
    Routes --> Checkout[Checkout session]
    Checkout --> Store[Redux Toolkit]
    Screens --> Store
    Store --> Repository[Catalog repository]
    Repository --> API[Mocki API]
    Store --> Sample[Bundled sample.json]
    Store <--> Storage[AsyncStorage]
    Checkout --> Payment[Mock payment]
```

The store starts with the bundled catalog, restores a valid cache and requests fresh products. Checkout keeps the address in memory. See the [architecture diagrams](docs/ARCHITECTURE.md) for the data flows.

## Technical decisions

- Expo Router owns the root stack, tab bar and checkout stack. React Native StyleSheet and navigation theme tokens provide shared presentation. The grid changes column count at 768 logical pixels.
- Redux Toolkit keeps product entities, quantities, favourites, history and sync status in one store per application root. The injected catalog source and storage port allow tests without network access. Selectors calculate totals in integer cents and exclude invalid lines. Checkout is blocked until all lines are valid.
- Zod validates catalog inputs and persisted snapshots. The sample has 40 string IDs, remote Picsum images and no inventory or category metadata. Bundled categories and stock are demo data. Item 3 is unavailable, item 4 has two units and all other bundled items have twelve. Prices assume USD. Remote records matching a sample ID, name and image URL inherit missing demo category and inventory. Explicit stock values take precedence. Unknown stock disables purchase.
- The app tries the supplied Mocki endpoint in the background. If it fails, use the last valid cached response or the bundled sample. New remote-only images may be unavailable offline. A valid empty response represents an empty catalog. Failed manual refreshes briefly report the failure while keeping the list usable. Refreshes share one request and retry transient errors with bounded jitter.
- AsyncStorage keys use the shoplite.v1 prefix with cart, favourites, history and catalog suffixes. Reads recover independently. Listener middleware serializes and coalesces user changes. Storage errors offer retry. Abrupt termination can interrupt pending saves.
- React Hook Form and Zod validate addresses. The checkout provider keeps personal data in memory only. A reducer guards payment transitions and ignores stale results. The lock is session-local. A production payment system would need server-side inventory checks and idempotency.

### Security and privacy

The app validates remote catalog data and stored snapshots before use. AsyncStorage holds catalog data, product IDs and quantities in unencrypted local storage. The address stays in memory for the mock checkout. Use fictional details. The app contacts Mocki for the catalog and Picsum for sample images.

### Testing strategy

Jest exercises store actions, recovery from storage failures and catalog normalization. React Native Testing Library renders routes with isolated stores to check navigation, product cards, the cart snapshot and checkout. Chrome tests use controlled responses to reproduce offline reloads and keyboard interactions. Installed native builds exercise custom links and persistence through process termination.

## Performance & Optimization

FlatList virtualizes grid rows and recent items. Fixed-size rows use getItemLayout with header offsets. Larger text and longer names use measured rows. Memoized cards subscribe to individual entities. expo-image caches images when supported. Scroll callbacks are throttled and live address validation waits 300 ms. Search stays immediate.

The first headless Chrome production-export baseline used 30 alternating search events with two animation frames after each input. The 95th percentile was 33.7 ms at 40 items and 34.0 ms at 1,000 items. These figures include frame scheduling and exclude remote image loading. They do not establish physical-device latency or an improvement over a previous version. See [verification notes](docs/VERIFICATION.md).

## Quality checks

[GitHub Actions](https://github.com/ZainaliSyed/shoplite-ecommerce-app-offline/actions/workflows/ci.yml) runs on pushes and pull requests. Open a completed run and download **shoplite-coverage** for the HTML report and JSON summary. The web job builds the production export and checks offline and keyboard shopping in Chrome.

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
