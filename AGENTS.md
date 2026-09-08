# Nocturne Rose

This repository owns palette definitions, application-specific theme adapters, and
the inventory of consumers in `CONSUMERS.md`.

- Keep ready-to-use application files committed under `dist/`.
- Generate and validate them with `npm run build` and `npm run check`.
- Keep generation self-contained: do not read consumer checkouts or live settings.
- Native adapters live under `adapters/<app>/`; token placeholders are rendered
  by the Node generator into the matching `dist/<app>/` path. Keep ordinary app
  behavior (keybindings, fonts, hosts, credentials) in consumer configuration.
- Do not add sync scripts, checkout discovery, or cross-repository freshness checks
  here or in consumers. Consumers load ordinary local theme files.
- When changing an adapter or adding an application, update `CONSUMERS.md` with its
  output, destination, and normal activation steps.
- Review the changed `dist/` files to identify which consumers need a manual update.
