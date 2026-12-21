# Changelog

## 0.1.0
- Initial import of Journey Cost, with a generic vehicle selector and locally saved editable vehicle profiles.
- Petrol and diesel price selection, with race-safe updates when switching vehicles.
- Retains round-trip routing, local API-key storage, parking estimates and manual overrides.
- Rejects Google Routes redirects without requiring the Cloudflare compatibility flag.

## 0.1.1
- Adds a GitHub Pages-compatible root entry point, generated from the shared vehicle and journey UI.
- Pages uses Google Maps JavaScript Routes and public fuel CSVs directly; parking tariffs are manually entered with a search link. Worker deployment retains automatic parking lookup.
