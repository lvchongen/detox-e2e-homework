# Detox E2E Homework

This repository contains a React Native Detox E2E test project built around a public Medusa mobile storefront app.

The goal of the homework is to show how I approach test strategy, framework structure, test data, selectors, reporting, and end-to-end coverage for a real mobile commerce workflow.

## Source Projects

The homework is based on publicly available open-source projects:

- Mobile app: https://github.com/bloomsynth/medusa-mobile-react-native
- Local backend: https://github.com/medusajs/dtc-starter

The main homework work is under:

```text
medusa-mobile-react-native/home_work
```

I also added Detox configuration, stable test IDs in the mobile app, local seed scripts, and setup scripts to make the E2E flow reproducible.

## Demo Video

The recorded full E2E workflow is available here:

[Watch the E2E demo video](./e2e.mp4)

<video src="./e2e.mp4" controls width="320"></video>

## Project Structure

```text
.
├── medusa-mobile-react-native/      # React Native mobile app and Detox test framework
│   └── home_work/                   # Detox tests, page objects, fixtures, helpers, reporter
├── medusa-backend/                  # Local Medusa backend used by the app during E2E runs
├── detox-product-images/            # Local product images used by seeded test products
└── scripts/                         # Environment bootstrap and seed scripts
```

## Why A Backend Is Included

The selected app is a real commerce app. To test meaningful flows such as product browsing, cart updates, login, address management, checkout, and order detail validation, the app needs realistic backend data.

The backend is included to make the homework reproducible:

- seeded products and inventory
- deterministic test account
- checkout data
- local product images
- local Medusa publishable API key wiring

The test account created by the setup script is:

```text
detox@example.com / password123
```

## Prerequisites

- macOS with Xcode and iOS Simulator
- Docker running locally
- Node.js 20+
- CocoaPods installed
- Ruby available on the machine

The default simulator used by the scripts is:

```text
iPhone 16
```

If your local Xcode does not have this simulator, update the simulator name in `medusa-mobile-react-native/detox.config.js` and `scripts/start-medusa-mobile.sh`.

## Run The Full E2E Suite

From the mobile app folder:

```bash
cd medusa-mobile-react-native
npm run e2e:full:ios
```

This command performs the full local setup:

- installs mobile npm dependencies
- installs iOS Pods
- builds the Detox iOS debug app
- starts Docker Postgres if needed
- prepares Medusa backend env
- installs backend dependencies if needed
- runs Medusa database setup and seed scripts
- prepares local product images
- starts backend, image server, and Metro
- creates the deterministic test customer
- boots the iOS simulator
- runs Detox tests
- generates an HTML report

To stop the local backend, image server, and Metro sessions after a run:

```bash
cd medusa-mobile-react-native
npm run e2e:stop
```

## Reports And Artifacts

After a run, the HTML report is generated at:

```text
medusa-mobile-react-native/reports/e2e/report.html
```

Detox logs, screenshots, and videos are generated at:

```text
medusa-mobile-react-native/artifacts/detox
```

The test command records:

- logs for all tests
- screenshots for failing tests
- videos for failing tests

## Run A Single Test File

```bash
cd medusa-mobile-react-native
npx detox test --configuration ios.sim.debug home_work/tests/auth-flow.e2e.ts
```

## Run A Single Test Case

```bash
cd medusa-mobile-react-native
npx detox test --configuration ios.sim.debug home_work/tests/order-flow.e2e.ts \
  --testNamePattern "completes a purchase from login to order detail" \
  --record-logs all \
  --take-screenshots failing \
  --record-videos failing
```

## Test Framework Design

The Detox framework is located in:

```text
medusa-mobile-react-native/home_work
```

It is organized as:

- `tests/`: E2E scenarios grouped by business area
- `pages/`: page objects for screens such as Home, Product Detail, Cart, Checkout, Address, Profile, and Order Detail
- `components/`: reusable UI component wrappers such as ProductCard and TabBar
- `data/`: test data and fixture factories
- `helpers/`: app launch and wait helpers
- `reporters/`: custom HTML reporter
- `setup.ts`: Detox/Jest setup

The Page Object layer keeps test cases readable and limits direct Detox selectors inside test files.

## Test Strategy

The test suite focuses on high-value commerce flows:

- smoke validation that seeded products are available
- existing customer login/logout
- new customer registration
- product browsing and product detail validation
- cart add, remove, quantity update, and total validation
- address add, edit, delete, and required field validation
- checkout address, delivery, payment, and review steps
- full order flow from login to order detail validation

The full order test is intentionally business-heavy because it demonstrates that the framework can support a realistic critical path, not only isolated screen checks.

## Main E2E Workflow

The complete E2E workflow is:

```text
Login
Browse products
Add three products to cart
Update quantity
Remove one product
Validate cart total
Fill checkout address
Select shipping method
Select payment method
Review order
Place order
Validate order detail
```

The test file is:

```text
medusa-mobile-react-native/home_work/tests/order-flow.e2e.ts
```

## Selector Strategy

The app was updated with stable `testID` selectors for automation-critical elements.

Examples:

- `home.product-card.<product-handle>`
- `cart.item`
- `cart.checkout-button`
- `checkout.shipping.first_name-input`
- `checkout.delivery-step`
- `checkout.payment-step`
- `checkout.review-step`
- `order-detail.screen`

For list rows, the tests prefer stable container selectors and scoped matching instead of fragile coordinate taps.

## Test Data Strategy

Static test data is stored under:

```text
medusa-mobile-react-native/home_work/data
```

Dynamic data factories are used where uniqueness matters, for example registration users and address data.

Backend seed scripts make product, inventory, images, and the deterministic customer account reproducible before test execution.

## Scope And Future Improvements

This homework focuses on the Detox mobile E2E framework and high-value user flows. I intentionally kept the scope practical for the assignment timeline.

Future improvements I would consider:

- CI integration: integrate the E2E tests into a pipeline so they can run automatically.
- Test data management: extend the current seed scripts into a stronger data layer, such as API-based fixture setup, DB query helpers, and scenario-specific test data dependencies.
