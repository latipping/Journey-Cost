# Journey Cost

UK round-trip fuel and parking calculator. Use the floating navigation to move between Journey, Vehicles, Library and Settings. The app icon is available as a favicon and when adding the site to a home screen. Start by adding a vehicle name, optional registration, fuel type and real-world UK MPG. Add, edit, delete and switch vehicles; profiles and the selected vehicle are stored locally in the browser. No vehicle or registration is pre-populated.

Save a journey after establishing its round-trip distance, then reopen it to restore its vehicle, distance and parking details and request the latest available daily fuel price unless you have chosen a manual pump price. Saved journeys are stored on this browser only. Previously looked-up parking charges are not automatically re-verified; check the tariff for the next visit.

Supports petrol (E10/E5) and diesel (B7 standard/premium), with daily UK average prices where available and manual pump-price entry. Enter the pump price in pence per litre directly under the vehicle selector; the cost updates immediately. Manual prices are remembered separately for each fuel type on this device, including when opening saved journeys, until you select “Use latest UK average”. Uses separate outbound and return Google Routes API calls; a personal key may be entered in the app and is stored locally, then sent through the Worker only for routing. Use an API-restricted key, enable billing and apply quotas. Parking tariff search requires an optional server-side OpenAI key; otherwise enter a known charge. Estimates exclude tolls, wear and clean-air charges.

## Run and deploy

- Node.js 20+; `npm test` builds and runs tests without live credentials.
- `npm run build` creates the standalone Worker at `dist/index.js`.
- For Cloudflare Workers, use `npx wrangler dev` locally or `npx wrangler deploy` to publish (requires your Cloudflare account). Configure optional `GOOGLE_MAPS_API_KEY` and `OPENAI_API_KEY` as Worker secrets, never in source.
- Before public deployment, configure appropriate access controls/rate limits for any server-funded APIs. A server key is not necessary for personal Google routing when using the user's own key.

Fuel averages: Fuel Tracker UK, using UK Government Fuel Finder data. Actual pump prices may differ.

## Release versions

The version is shown in the app footer and is generated from the `version` field in `package.json`. Increment the version for each release (patch for fixes and small improvements, minor for substantial backward-compatible features, major for breaking changes). Add the matching section to `CHANGELOG.md`, run `npm test`, and commit the regenerated `index.html` in the release pull request. Both Pages and the Worker use the same version.

## GitHub Pages

This repository also contains a generated root `index.html` and `pages-runtime.js`, for GitHub Pages publishing from the main branch, root directory. No build settings or server secrets are needed on Pages. After changes to the shared HTML, run `npm run build` and commit the regenerated root HTML.

For automatic routes on Pages, enable **Maps JavaScript API** and **Routes API** (billing required). Create a browser key restricted to your website (e.g. `https://latipping.github.io/*` for this project) and those APIs. Enter the key into the app on your device. The browser version calls Google directly and looks up fuel data from a public CSV. It supports manual parking tariffs and links to search for car park charges; automatic parking tariff search remains a Worker-only feature because Pages cannot protect server API secrets.

