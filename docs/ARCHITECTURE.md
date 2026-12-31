# ShopLite architecture

[Plan](PLAN.md) · [Implementation prompt](PROMPT.md)

**Feature-based modules with Clean Architecture principles, unidirectional Redux data flow and offline-first catalog reads.** Keep business rules independent of Expo, network and storage APIs. The diagrams show runtime behavior. The feature model owns its contracts, and the app root supplies concrete implementations.

## Runtime diagram

Follow a product tap down through the screen and hooks. Follow the dotted arrows back to see how the UI gets updated without reading storage.

```mermaid
flowchart TB
  root["App root · create dependencies and store once"] --> providers["Redux and theme providers"]
  providers --> router["Expo Router · route error boundaries"]
  router --> tabs["Products · Cart · Favourites"]
  router --> detail["Product detail · /product/[id]"]
  tabs -->|Cart| checkout["Checkout provider · local state machine"]
  guard -->|submit once| payment["Injected mock payment service"]
  payment -.->|result| checkout
  subgraph views["Presentation"]
    screen["Feature screen · container"] --> card["Composed views · cards, controls, empty states"]
    card -.->|events| screen
    screen --> hooks["O01 address debounce · O02 scroll throttle · feature hooks"]
    card --> list["O12 lazy cached images · O13 virtualized grid"]
  end
  tabs --> screen
  detail --> screen
  checkout --> screen
  subgraph app["Application and domain"]
    commands["Typed actions and async thunks"] --> slices["O05 normalized catalog · O08 optimistic cart and favourites · history"]
    slices --> rules["Pure rules · stock, quantities, history limits"]
    slices -.-> selectors["O06 memoized selectors · O07 per-item subscriptions"]
  end
  hooks --> commands
  selectors -.-> hooks
  hooks -.->|view data| screen
  checkout -->|purchase completed| commands
  commands -->|load or refresh| port["Catalog repository contract"]
  port -.->|validated result| commands
  slices -->|after hydration| listener["O09 listener · coalesce and serialize per key"]
  checkout --> guard["O14 attempt ID and receipt guard"]
  screen -.-> metrics["O15 profiling and regression evidence"]
  listener --> storage["AsyncStorage · cart, favourites, history"]
  storage -.->|bootstrap reads| commands
```

## Catalog data flow

The repository owns the catalog cache. Redux listeners save the other three snapshots. This separates catalog freshness from user edits.

```mermaid
flowchart TD
  start["Bootstrap"] --> read["Repository · validate versioned cache"]
  read -->|valid| show["Publish normalized products"]
  read -->|missing or invalid| bundle["Bundled JSON and demo metadata"]
  bundle --> adapter["Product adapter · validate and normalize"]
  adapter -->|valid bundle| show
  adapter -->|invalid bundle| error["Recoverable startup error · retry"]
  show --> refresh["O10 stale-while-revalidate"]
  trigger["Reconnect or manual refresh"] --> refresh
  refresh --> shared["O04 share one refresh per catalog"]
  shared --> api["O03 abortable GET with timeout"]
  api -->|transient failure| delay["O11 capped backoff with jitter"]
  delay -->|budget remaining| api
  delay -->|exhausted| stale
  api -->|response| normalize["Same product adapter · remote input"]
  api -->|permanent HTTP error| stale["Keep current data · show status and retry"]
  api -->|superseded| drop["Discard late result without retry"]
  normalize -->|invalid| stale
  normalize -->|valid including empty| publish["Update Redux and timestamp"]
  publish --> save["Persist versioned normalized catalog"]
  save -->|write failed| warn["Keep fresh data in memory · retry save"]
```

Persist normalized products with integer cents. Validate the cached schema directly to avoid converting cents twice. Version mismatches fall back to the bundle. A startup retry can also request the remote source if both local sources fail.

## Pattern responsibilities

Use these patterns through existing React and Redux mechanisms where possible. The numbers map to the [master prompt](PROMPT.md#architecture-contract).

| ID | Pattern | ShopLite responsibility |
| --- | --- | --- |
| 01 | Repository | A catalog contract exposes local load and remote refresh. Screens never select a storage key or endpoint. |
| 02 | Adapter | Convert unknown API and fixture records into the same product type. Keep the cache decoder separate. |
| 03 | Strategy | A pure source-selection function prefers a usable cache, then the bundle. Refresh independently. |
| 04 | Facade | Expose feature operations such as add, decrement and remove through a small useCart API. |
| 05 | Observer | Subscribe to selected Redux values and connectivity changes. Release subscriptions on unmount. |
| 06 | Dependency injection | Pass the repository and storage into thunks and listeners, and mock payment into checkout. Tests supply fakes. |
| 07 | Factory | createAppStore(dependencies) constructs the configured store and its listeners. Fixture factories create independent test data. |
| 08 | Container and presentational components | Screens coordinate hooks. ProductCard receives display props and event callbacks. |
| 09 | Custom hooks | Encapsulate reusable behavior such as responsive column counts and product selection. |
| 10 | Composition | Assemble screens from shared controls, grid, empty states and feature-specific components. |
| 11 | Provider | Scope Redux and theme to the app and the transient checkout draft to its route stack. |
| 12 | Reducer | Enforce deterministic cart and history transitions. Supply current stock through a validated action or coordinated state transition. |
| 13 | Selector | Derive totals, badge, categories and filtered items from canonical state. |
| 14 | Singleton lifetime | Keep one store per mounted application root across rerenders. Create a new store for each test and isolated web render. |
| 15 | Middleware | Redux Toolkit listener middleware serializes writes per key and retries only the latest snapshot. |
| 16 | State machine | Use typed checkout transitions and explicit catalog loading, refreshing, ready and error states. |
| 17 | Cache-aside and stale-while-revalidate | Read local data first, refresh in the background and retain the last valid data on failure. |
| 18 | Error boundary | Isolate unexpected render failures by route with retry and a safe return to Products. Handle network, storage and event errors explicitly. |

## Proposed source tree

Only route files live under src/app. Create each module when its first consumer needs it.

```text
shoplite-ecommerce-app-offline/
├── docs/                         Plan, diagram, prompt and later evidence
├── assets/images/                Local fallback artwork
├── src/
│   ├── app/
│   │   ├── _layout.tsx           Providers, bootstrap and root stack
│   │   ├── (tabs)/
│   │   │   ├── _layout.tsx       Tab bar and derived cart badge
│   │   │   ├── index.tsx         Products
│   │   │   ├── cart.tsx
│   │   │   └── favourites.tsx
│   │   ├── checkout/
│   │   │   ├── _layout.tsx       Transient checkout provider and guards
│   │   │   ├── address.tsx
│   │   │   ├── summary.tsx
│   │   │   └── confirmation.tsx
│   │   └── product/[id].tsx      Parameter validation and detail screen
│   ├── store/                    createAppStore, injected dependencies, typed hooks, listeners
│   ├── features/
│   │   ├── catalog/
│   │   │   ├── data/             Repository, source selection, adapter, cache decoder
│   │   │   │   └── sources/      Remote, cache, sample.json and demo metadata
│   │   │   ├── hooks/            useProducts and useProductDetails
│   │   │   ├── model/            Product type, repository contract, slice and selectors
│   │   │   ├── components/       Cards, grid, category tabs, stock and image zoom
│   │   │   └── screens/          ProductsScreen, ProductDetailScreen
│   │   ├── cart/
│   │   │   ├── hooks/            useCart
│   │   │   ├── model/            Quantity rules, slice and total selectors
│   │   │   ├── components/       CartLine and quantity controls
│   │   │   └── screens/          CartScreen
│   │   ├── history/              Recent IDs, selectors and horizontal list
│   │   ├── checkout/
│   │   │   ├── model/            Address schema, checkout reducer, payment contract and guards
│   │   │   ├── hooks/            useCheckout
│   │   │   ├── services/         Local mock payment adapter
│   │   │   └── screens/          Address, summary and confirmation
│   │   └── favourites/
│   │       ├── model/            Saved IDs and selectors
│   │       └── screens/          FavouritesScreen
│   ├── shared/
│   │   ├── hooks/                Responsive layout and connectivity subscriptions
│   │   ├── ui/                   Buttons, skeletons, route fallback and empty states
│   │   ├── theme/                Color, typography and spacing
│   │   ├── storage/              Versioned JSON read/write helpers
│   │   └── money/                Minor-unit conversion and formatting
│   └── test/                     Provider harness, fixtures, fake services and integration tests
├── app.json
├── package.json
├── tsconfig.json
└── README.md
```

Place unit and component tests beside the code they exercise, outside the route directory. Route files compose screens. Compose history and catalog at the Products route. Track resolved detail visits from the detail route. Checkout reads cart selectors and dispatches cart actions. Cart, history and favourites may consume catalog selectors and components through its public exports. Keep catalog independent of those features by passing action callbacks into reusable views. Shared modules never import features. The store wires dependencies together.

## State and failure handling

| Owner | Canonical data | Persistence |
| --- | --- | --- |
| Catalog | Ordered string IDs, products by ID, source, refresh status, last success time | Last validated API response with schema version and timestamp |
| Cart | Product ID to positive integer quantity | Versioned quantities only |
| Favourites | Unique product IDs | Versioned ID array |
| History | Up to ten distinct product IDs, most recent first | Versioned ID array |
| Checkout provider | Address draft, order snapshot, submission status and receipt | Memory only, cleared on exit |
| Screen | Search text, selected category, zoom, focus, image failure state | Session only |

1. **Start locally.** Validate the bundle and read the four storage keys independently. Prefer a valid cached catalog over the bundle. Recover invalid keys separately. Gate mutations until hydration finishes and only then enable persistence. Resolve deep links against the hydrated catalog before deciding that a product is missing.
2. **Refresh safely.** Use one request at a time with a timeout. Accept string or numeric IDs and either image field. Reject duplicate IDs, invalid prices and malformed responses before replacing good data. Keep a successful empty response distinct from a request failure. Show the current data source, stale status and retry when appropriate.
3. **Keep identity stable.** Use the active catalog for prices and availability. Apply demo metadata only to the supplied fixture. Keep missing cart lines visible and removable, flag unavailable quantities and exclude invalid lines from payable totals with an explanation. Allow reducing or removing them. Unknown inventory shows “Stock unavailable” and disables adding.
4. **Derive values.** Convert prices to integer cents at ingestion. Sum quantities for the badge and multiply cents by quantity for line totals. Reuse the same selectors in screens and tests. Never persist calculated totals or product copies in the cart. Block checkout while any line is invalid.
5. **Save changes.** Serialize writes per key so older saves cannot win. Retain in-memory changes on failure, show a save warning and retry the latest snapshot. Store no credentials or payment details.
6. **Render efficiently.** Use FlatList with stable IDs, a column-count key on breakpoint changes and image placeholders. Support variable-height text. Use memoized cards, stable callbacks, memoized selectors and lazy expo-image rendering within the FlatList window. Implement getItemLayout for fixed grid rows and the fixed-width history rail. Measure row stride including spacing and account for header offsets. Fall back to measured rows when text scaling or wrapping changes height.

## Interaction boundaries

- **Discovery** — Memoize the intersection of the normalized name query and selected category. Derive categories from the active catalog with an All tab. Reset a removed category after refresh. Measure tab bounds after layout and animate indicator position and width with Reanimated. Use Gesture Handler for pinch and pan. Keep transformations local to the image and reset on close or product change.
- **History** — On a valid detail focus after hydration, move the ID to the front, remove duplicates and trim to ten. Ignore missing products when rendering. A cart or favourite update never counts as a visit.
- **Offline** — Revalidate after bootstrap, reconnect and user refresh. Treat connectivity as a hint. A 404 indicates a service failure, not necessarily a disconnected device. Keep a timestamped last-good snapshot. Surface cache write errors separately from fetch errors.
- **Checkout** — React Hook Form and Zod validate the address. A checkout-scoped provider holds the draft and frozen review lines. Compare IDs, quantities, stock and prices again on submission. Require a fresh review after changes. Lock submission while pending and deduplicate by attempt ID. On success retain the receipt, clear purchased items once, flush the cart save and replace the review route with confirmation. If storage fails, retry saving without replaying payment. Prevent edits during submission. Route guards send missing drafts to address and empty carts to Cart, except for a valid receipt. Discard personal data on exit and never log it.

## Checkout state machine

The checkout provider owns the reducer. Route changes follow accepted transitions. An injected service performs the mock payment outside the reducer. Ignore duplicate submissions and responses that do not match the active attempt.

```mermaid
stateDiagram-v2
  [*] --> Address : valid cart
  Address --> Validating : continue
  Validating --> Address : invalid fields
  Validating --> Review : valid draft
  Review --> Address : edit
  Review --> Cart : invalid cart
  Review --> Review : price changed, renew review
  Review --> Processing : confirm unchanged order
  Processing --> Failed : declined
  Failed --> Review : retry with fresh checks
  Processing --> Confirmed : approved once
  Confirmed --> Confirmed : retry cart save only
  Confirmed --> [*] : return to Products
  Cart --> [*]
```

Use a discriminated union so only Processing has an active attempt ID and only Confirmed holds a receipt. A failed save after approval must never send a shopper back through payment.

## Operation lifetimes

- **Screen** — Cancel trailing address validation on blur, submit or unmount and validate immediately on blur or submit. Flush the final scroll offset on scroll end. Dispose of timers and subscriptions on unmount. Render the virtualized grid from IDs. Row containers select their own data and pass stable props to ProductCard.
- **Repository** — Share one promise per catalog through the entire retry cycle. A departing subscriber detaches without aborting other consumers. Abort on repository disposal or explicit supersession. Release the matching in-flight entry in finally. Check generation before publishing and queue catalog writes in order so late results cannot overwrite newer data.
- **Retry policy** — For catalog GET only, retry network failures, timeouts and transient 5xx responses up to three times with full jitter between zero and 1, 2 and 4 seconds respectively. Use a 5-second attempt timeout and a 20-second overall deadline including waits. Stop on cancellation, validation failure or permanent errors. Keep stale data visible. Never retry payment through this policy.
- **Storage** — After hydration, write the first user snapshot immediately. Replace pending snapshots with the newest while a write runs. On backgrounding request a best-effort flush. On checkout success prioritize and await the cleared cart behind any active write. Failed saves retain the latest dirty snapshot. Abrupt termination can interrupt unsaved edits.
- **Checkout** — Keep the attempt guard and simulated receipt in memory for the checkout session. Reuse a pending attempt and ignore duplicate callbacks. A fresh attempt follows a definitive decline and renewed review. This local simulation provides no cross-device payment guarantee.
- **Types** — Use strict TypeScript for source, tests, fixtures and mocks. Brand or otherwise distinguish normalized cents from incoming decimal prices. Validate unknown external values before use. Narrow async states with exhaustive checks.
