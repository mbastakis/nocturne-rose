# Nocturne Rose

Nocturne Rose is the canonical palette used by Michail Bastakis's workstation, Sisyphus, and Homepage configurations.

## Source Of Truth

Edit only `tokens/nocturne-rose.json`. The files under `dist/` are generated and committed so consumers can vendor exact, reviewable snapshots without requiring this repository during builds or deployment.

```bash
mise exec task -- task generate
mise exec task -- task check
```

## Outputs

- `dist/nocturne-rose.json`: resolved JSON tokens including derived RGB values
- `dist/nocturne-rose.css`: portable CSS custom properties
- `dist/nocturne-rose.js` and `.d.ts`: JavaScript and TypeScript API
- `dist/chezmoi/nocturne-rose.yaml`: Chezmoi data preserving the dotfiles theme contract
- `dist/sisyphus/`: local npm package with Sisyphus semantic CSS
- `dist/homepage/nocturne-rose.css`: Homepage token snapshot
- `dist/authentik/nocturne-rose.css`: authentik brand CSS (tokens plus the dark-theme PatternFly color mapping)
- `dist/vivaldi/settings.json`: Vivaldi import settings

Consumers deliberately commit generated snapshots. Their refresh commands copy these outputs and their checks compare against a sibling checkout when available.
