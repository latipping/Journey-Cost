# Changelog

## 0.2.2
- Keep bottom navigation visible when iPhone browser controls change the available screen height.

## 0.2.1
- Use Refresh now beside the version number to check for updates. Open the new release after saving any changes.

## 0.1.0
- Initial import of Journey Cost, with a generic vehicle selector and locally saved editable vehicle profiles.
- Petrol and diesel price selection, with race-safe updates when switching vehicles.
- Retains round-trip routing, local API-key storage, parking estimates and manual overrides.
- Rejects Google Routes redirects without requiring the Cloudflare compatibility flag.

## 0.1.1
- Adds a GitHub Pages-compatible root entry point, generated from the shared vehicle and journey UI.
- Pages uses Google Maps JavaScript Routes and public fuel CSVs directly; parking tariffs are manually entered with a search link. Worker deployment retains automatic parking lookup.

## 0.1.2
- Save named journeys locally, including the route distance, vehicle and parking details. Reopen a journey to refresh the fuel price without another routing request; delete saved journeys when no longer needed.
- GitHub Pages refresh now downloads updated daily fuel data instead of retaining the first download indefinitely.
- Places the editable pump price next to the vehicle selector; manual prices update costs immediately and are remembered separately for each fuel type until the UK average is selected.

## 0.1.3
- Displays the release version in the app footer on both GitHub Pages and Cloudflare Workers, generated from package.json.

## 0.2.0
- Separates Journey, Vehicles, Library and Settings into four screens with a floating, accessible icon navigation bar.
- Adds vehicle selection cards and a dedicated saved-journey library; selecting a saved journey opens the calculator with updated pricing.
- Adds an original route-and-pound icon, favicon, Apple touch icon and installable web app manifest for both deployments.
