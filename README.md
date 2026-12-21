# Journey Cost

UK round-trip fuel and parking calculator. Start by adding a vehicle name, optional registration, fuel type and real-world UK MPG. Add, edit, delete and switch vehicles; profiles and the selected vehicle are stored locally in the browser. No vehicle or registration is pre-populated.

Supports petrol (E10/E5) and diesel (B7 standard/premium), with daily UK average prices where available and manual pump-price entry. Uses separate outbound and return Google Routes API calls; a personal key may be entered in the app and is stored locally, then sent through the Worker only for routing. Use an API-restricted key, enable billing and apply quotas. Parking tariff search requires an optional server-side OpenAI key; otherwise enter a known charge. Estimates exclude tolls, wear and clean-air charges.

## Run and deploy

- Node.js 20+; `npm test` builds and runs tests without live credentials.
- `npm run build` creates the standalone Worker at `dist/index.js`.
- For Cloudflare Workers, use `npx wrangler dev` locally or `npx wrangler deploy` to publish (requires your Cloudflare account). Configure optional `GOOGLE_MAPS_API_KEY` and `OPENAI_API_KEY` as Worker secrets, never in source.
- Before public deployment, configure appropriate access controls/rate limits for any server-funded APIs. A server key is not necessary for personal Google routing when using the user's own key.

Fuel averages: Fuel Tracker UK, using UK Government Fuel Finder data. Actual pump prices may differ.
