# ScooterDeals

An interactive scooter rental comparison demo built with React, TypeScript, Leaflet, Vite, and Express.

## Demo data

Scooter positions, availability, prices, and promotions are generated demo data, not live fleet information or guaranteed offers. Location search and map tiles use external services.

## Run locally

Requires Node.js 20 or later.

```sh
npm ci
npm run dev
```

The app serves on port 5000 by default.

## Production

```sh
npm run build
npm start
```

## Checks

```sh
npm run check
npm test
```

End-to-end tests require Playwright browser dependencies.

## Replit publishing

Production build and run commands are configured in `.replit`. Open Publishing, select Public under Sharing, and click Publish.
