# Where Nocturne Rose is used

This repository owns the palette and ready-to-use application theme files. Consumers
keep ordinary local copies. They do not locate this checkout, run theme sync scripts,
or compare their files against it during builds.

## Updating the theme

1. Edit `tokens/nocturne-rose.json` or an application adapter in this repository.
2. Run `npm run build`, then `npm run check`.
3. Review `git diff -- dist/`. The changed application directories are the update
   checklist; use the destinations below to find their consumers.
4. Copy the changed files into the relevant consumer, review and commit there, then
   use its normal configuration apply or application build/deployment workflow.

Copying files is an explicit maintenance action. No script in this repository writes
into another repository or into the live workstation.

## Web applications

Destinations are relative to the root of the `kavouki` repository.

| Output | Consumer destination | Activate |
| --- | --- | --- |
| `dist/sisyphus/*` | No current consumer | The local theme package of Sisyphus, which is archived. |
| `dist/homepage/nocturne-rose.css` | No current consumer | Include it in Homepage's `custom.css`. |
| `dist/authentik/nocturne-rose.css` | `applications/authentik/tofu/nocturne-rose.generated.css` | From Kavouki, run `mise exec task -- task authentik:tofu:plan`, review, then `mise exec task -- task authentik:tofu:apply` for Hyperion branding. |

Authentik combines its local CSS with structural brand overrides, which belong to
Kavouki.

## Workstation

Destinations are relative to the root of the `dotfiles` repository, which is
chezmoi's source. Copy native files there, then preview and apply only their existing
managed targets. Do not add new managed targets without approval. Prefer native theme
selection or native file loading. Where an application has neither, update only the
color settings in its existing config; preserve ordinary behavior and host/secret
templates. There is no shared `theme-fragments/` directory.

| Output under `dist/` | Consumer source destination | Activate |
| --- | --- | --- |
| `bat/Nocturne Rose.tmTheme` | `private_dot_config/bat/themes/Nocturne Rose.tmTheme` | Apply, then `bat cache --build`; bat's config selects `Nocturne Rose`. |
| `btop/nocturne-rose.theme` | `private_dot_config/btop/themes/nocturne-rose.theme` | btop config selects `nocturne-rose.theme`; restart btop. |
| `delta/nocturne-rose.gitconfig` | `private_dot_config/delta/themes/nocturne-rose.gitconfig` | Git's existing native include and `delta.features` select it. |
| `k9s/nocturne-rose-transparent.yaml` | `private_dot_config/k9s/skins/nocturne-rose-transparent.yaml` | k9s config selects the skin; restart k9s. |
| `neomutt/colors.muttrc` | `private_dot_config/neomutt/colors.muttrc` | Existing NeoMutt `source` loads it; restart NeoMutt. |
| `nvim/lua/themes/**` | `private_dot_config/nvim/lua/themes/` | Complete palette, theme, entry point and highlight modules; restart Neovim with its existing `nocturne-rose` selector. |
| `obsidian/Nocturne Rose/*` | `private_Documents/notes/dot_obsidian/themes/Nocturne Rose/` | CSS and manifest; choose Nocturne Rose in Appearance. Preserve the CSS's upstream license notices. |
| `opencode/nocturne-rose.json` | `private_dot_config/opencode/themes/nocturne-rose.json` | Existing OpenCode theme selector loads it; restart OpenCode. |
| `rex/nocturne-rose` | `private_dot_config/rex/themes/nocturne-rose` | Apply the theme file, then run `rex -C CLIENT do client.theme.import path="$HOME/.config/rex/themes/nocturne-rose"` to import and select it. Re-import after updates. Uses Ghostty format with an intentional pure black (`#000000`) background; other palette colors retain Nocturne Rose tokens. Theme selection belongs to the app, not `init.lua`. |
| `sketchybar/colors.sh` | `private_dot_config/sketchybar/colors.sh` | Existing shell/Lua color loader; reload SketchyBar. |
| `taskwarrior/nocturne-rose.theme` | Portable theme; no current workstation consumer | For a new installation, load it with Taskwarrior's native `include`. |
| `tuicr/nocturne-rose.toml`, `bat/Nocturne Rose.tmTheme` | `private_dot_config/tuicr/themes/` | Apply both files and config; set `theme = "nocturne-rose"` and `transparent_background = false` in tuicr's config, then restart tuicr. The syntax theme reuses bat's generated TextMate theme. |
| `vicinae/nocturne-rose.toml` | `private_dot_local/private_share/private_vicinae/themes/nocturne-rose.toml` | Settings select `nocturne-rose`; reload Vicinae. |
| `yazi/theme.toml` | `private_dot_config/yazi/theme.toml` | Restart Yazi. |
| `borders/nocturne-rose.sh` | Portable config snippet; no current workstation consumer | For a new installation, copy the active/inactive color entries into the options array of `bordersrc`. |
| `fzf/nocturne-rose.opts` | `private_dot_config/fzf/nocturne-rose.opts` | `FZF_DEFAULT_OPTS_FILE` in the existing fzf shell config loads this native options file. Apply both files and open a new shell. |
| `gh-dash/nocturne-rose.yml` | Portable config snippet; no current workstation consumer | For a new installation, merge into gh-dash's native config. |
| `ghostty/nocturne-rose` | Portable complete Ghostty theme; no current workstation consumer | For a new installation, place in Ghostty's themes directory and select `theme = nocturne-rose`. Partial color/cursor exports remain available for mixed configs. |
| `lazygit/nocturne-rose.yml` | `private_dot_config/lazygit/themes/nocturne-rose.yml` | `LG_CONFIG_FILE` in `.zshenv` lists the existing application config first and this theme second. Apply the configs and `.zshenv`, then restart LazyGit from a new shell. |
| `macos/nocturne-rose.sh` | Appearance settings in `literal_bin/executable_macos-settings.tmpl` | Copy the native defaults commands into the existing settings script; its rendered-content hash triggers normal macOS defaults maintenance. |
| `starship/nocturne-rose.toml` | Palette table in `private_dot_config/starship.toml` | Copy the palette table into the existing native config; `palette = "nocturne-rose"` selects it. Starship has no external palette include. |
| `tmux/nocturne-rose-palette.conf`, `tmux/nocturne-rose-styles.conf` | Portable config snippets; no current workstation consumer | For a new installation, source palette before TPM and styles after TPM. |
| `docs/theme.css`, `docs/showcase.md`, `docs/favicon.svg` | No current consumer | Styles, a sample page and an icon for a documentation site. |

Native snippets can also be loaded using an application's own source/include
mechanism where supported. Keep each theme beside its application configuration,
not in a shared snippet directory. New managed files require explicit approval.

## Generic exports

The top-level `dist/nocturne-rose.{json,css,js,d.ts}` files are generic exports for
future consumers. Add an entry here whenever another application adopts the theme.

## Vivaldi

Copy `dist/vivaldi/settings.json` and `dist/vivaldi/nocturne-rose.zip` to
`private_dot_config/vivaldi/themes/nocturne-rose/` in `dotfiles`.
Apply those managed files with Chezmoi, then import the ready-made archive in Vivaldi's
Settings → Themes. Re-importing updates the theme using its stable ID.
