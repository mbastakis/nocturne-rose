# Nocturne Rose

Nocturne Rose is the canonical palette and collection of ready-to-use theme files for Michail Bastakis's workstation, Sisyphus, Homepage, and Authentik.

## Source Of Truth

Edit colors in `tokens/nocturne-rose.json`. Application adapters also live here. The files under `dist/` are generated and committed, ready to copy into each application's configuration. Consumers only load their local theme files.

```bash
mise exec task -- task generate
mise exec task -- task check
```

## Outputs

Application adapters under `adapters/<app>/` generate native files into
`dist/<app>/`. Adapters use `{{palette.rose}}`-style token placeholders; optional
formats include `hex` (without `#`), `json`, `rgb`, `argb`, `rgb01` (normalized RGB),
and `id` (hyphens to underscores). Generation requires only Node and this checkout.

For example, an application's TOML adapter can contain:

```toml
accent = "{{palette.rose}}"
background = "{{palette.base}}"
```

Its committed `dist/` file contains ordinary TOML with resolved colors, ready for
the application to load.

- `dist/nocturne-rose.json`: resolved JSON tokens including derived RGB values
- `dist/nocturne-rose.css`: portable CSS custom properties
- `dist/nocturne-rose.js` and `.d.ts`: JavaScript and TypeScript API
- `dist/<app>/`: ready-made workstation themes and native configuration fragments
- `dist/sisyphus/`: local npm package with Sisyphus semantic CSS
- `dist/homepage/nocturne-rose.css`: Homepage token snapshot
- `dist/authentik/nocturne-rose.css`: authentik brand CSS (tokens plus the dark-theme PatternFly color mapping)
- `dist/vivaldi/settings.json` and `nocturne-rose.zip`: Vivaldi settings and ready-to-import theme archive

Workstation outputs cover Ghostty, tmux, Starship, fzf, Neovim, OpenCode,
LazyGit, gh-dash, tuicr, delta, bat, Yazi, btop, k9s, Taskwarrior, NeoMutt,
SketchyBar, Borders, Vicinae, Obsidian, and macOS appearance settings.

See [CONSUMERS.md](CONSUMERS.md) for the applications, copy destinations, and activation steps. After changing the theme, review the changed `dist/` directories to see which applications need updating. There are no cross-repository sync scripts or checkout-discovery checks.

## Ownership

- **Here:** colors, application color mappings, complete native theme files, and
  the list of consumers. `npm run check` validates only this repository's outputs.
- **Consumer repositories:** local copies and ordinary theme selection/imports.
  General application settings and deployment remain with their owners.

Some applications accept a standalone theme; others need a small native fragment
included in their existing configuration. Both are supplied ready-made. Chezmoi
can include a local fragment verbatim without knowing the palette or generating
any colors.

When retiring an adapter, remove its old `dist/` file too; the check reports outputs
that no longer have a source.

## Adding an application

1. Add its native theme or configuration fragment under `adapters/<app>/`. Use a
   `.tmpl` suffix only when it contains token placeholders; ordinary companion
   files are copied into the distribution unchanged.
2. Generate the distribution and inspect the resulting native files.
3. Record the consumer destination and activation steps in `CONSUMERS.md`.
4. Put those files in the consumer and configure the app to load them normally.
