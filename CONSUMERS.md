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

Paths below are relative to `home-workspace/`.

| Output | Consumer destination | Activate |
| --- | --- | --- |
| `dist/sisyphus/*` | `server/apps/sisyphus/sisyphus_main/frontend/vendor/nocturne-rose/` | Run `mise exec task -- task icons:generate icons:check build:frontend` and commit Sisyphus. Update the pinned Sisyphus revision in Kavouki's `applications/taskboard/ansible/roles/taskboard/defaults/main/config.yml` and deploy Taskboard. |
| `dist/homepage/nocturne-rose.css` | `server/kavouki/kavouki_main/applications/homepage/ansible/roles/homepage/templates/nocturne-rose.generated.css.j2` | From Kavouki, run `mise exec task -- task homepage:validate homepage:config:plan`, review, then `mise exec task -- task homepage:config:apply`. |
| `dist/authentik/nocturne-rose.css` | `server/kavouki/kavouki_main/applications/authentik/tofu/nocturne-rose.generated.css` | From Kavouki, run `mise exec task -- task authentik:tofu:plan`, review, then `mise exec task -- task authentik:tofu:apply` for Hyperion branding. |

Sisyphus uses its local theme package for CSS, PWA metadata, and icon colors.
Homepage includes its local CSS in `custom.css.j2`. Authentik combines its local CSS
with structural brand overrides. Those normal loading mechanisms belong to the apps.

Kavouki's Taskboard commands delegate to the TaskChampion/Taskboard pair. After
updating the pinned Sisyphus revision, use the normal `taskboard:plan` and
`taskboard:apply` workflow through `mise exec task -- task`.

## Workstation

Consumer destinations below are relative to `dotfiles/dotfiles_main/`. Copy native
files into the active chezmoi source, then preview and apply only their existing
managed targets. Do not add new managed targets without approval. The ignored
`theme-fragments/` directory is source-only: mixed configs use plain chezmoi includes
to keep their existing live file ownership and preserve host/secret templates.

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
| `sketchybar/colors.sh` | `private_dot_config/sketchybar/colors.sh` | Existing shell/Lua color loader; reload SketchyBar. |
| `taskwarrior/nocturne-rose.theme` | `private_dot_config/task/nocturne-rose.theme` | Taskwarrior's existing native include loads it. |
| `tuicr/nocturne-rose.toml`, `bat/Nocturne Rose.tmTheme` | `private_dot_config/tuicr/themes/` | Apply both files and config; set `theme = "nocturne-rose"` and `transparent_background = false` in tuicr's config, then restart tuicr. The syntax theme reuses bat's generated TextMate theme. |
| `vicinae/nocturne-rose.toml` | `private_dot_local/private_share/vicinae/themes/nocturne-rose.toml` | Settings select `nocturne-rose`; reload Vicinae. |
| `yazi/theme.toml` | `private_dot_config/yazi/theme.toml` | Restart Yazi. |
| `borders/nocturne-rose.sh` | `theme-fragments/borders/nocturne-rose.sh` | Included within the existing bordersrc options array; apply bordersrc and restart borders. |
| `fzf/nocturne-rose.zsh` | `theme-fragments/fzf/nocturne-rose.zsh` | Included by `private_dot_config/zsh/fzf.zsh.tmpl`; apply fzf.zsh and open a new shell. |
| `gh-dash/nocturne-rose.yml` | `theme-fragments/gh-dash/nocturne-rose.yml` | Included by gh-dash's config template; apply config and restart gh-dash. |
| `ghostty/nocturne-rose-colors`, `ghostty/nocturne-rose-cursor` | Same paths under `theme-fragments/ghostty/` | Included at their original positions in Ghostty's config; apply config and reload Ghostty. |
| `ghostty/nocturne-rose` | Portable complete Ghostty theme | For new installations, place in Ghostty's themes directory and select `theme = nocturne-rose`. Existing workstation uses the two fragments above to preserve configuration order. |
| `lazygit/nocturne-rose.yml` | `theme-fragments/lazygit/nocturne-rose.yml` | Included within the existing `gui` config; apply config and restart LazyGit. |
| `macos/nocturne-rose.sh` | `theme-fragments/macos/nocturne-rose.sh` | Included in `literal_bin/executable_macos-settings.tmpl`; its existing rendered-content hash triggers normal macOS defaults maintenance. |
| `starship/nocturne-rose.toml` | `theme-fragments/starship/nocturne-rose.toml` | Included by starship.toml; literal `palette = "nocturne-rose"` selects it. |
| `tmux/nocturne-rose-palette.conf`, `tmux/nocturne-rose-styles.conf` | Same paths under `theme-fragments/tmux/` | Included before TPM and after TPM respectively. Apply tmux.conf, then reload it normally. Keep this ordering. |
| `docs/theme.css`, `docs/showcase.md`, `docs/favicon.svg` | Same paths under `docs/` | Committed directly; normal docs serving and GitHub Pages deployment require no rendering step. The docs shell reads browser theme-color metadata from the stylesheet's `--nocturne-base`. |

Native snippets can also be loaded using an application's own source/include
mechanism where supported. The workstation uses source-only snippets when a
separate live theme file would expand chezmoi ownership.

## Generic exports

The top-level `dist/nocturne-rose.{json,css,js,d.ts}` files are generic exports for
future consumers. Add an entry here whenever another application adopts the theme.

## Vivaldi

Copy `dist/vivaldi/settings.json` and `dist/vivaldi/nocturne-rose.zip` to
`dotfiles/dotfiles_main/private_dot_config/vivaldi/themes/nocturne-rose/`.
Apply those managed files with Chezmoi, then import the ready-made archive in Vivaldi's
Settings → Themes. Re-importing updates the theme using its stable ID.
