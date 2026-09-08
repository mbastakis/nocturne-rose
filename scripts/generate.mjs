import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { renderTemplate } from "./render-template.mjs";
import { zipFile } from "./zip.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = join(root, "tokens/nocturne-rose.json");
const check = process.argv.includes("--check");
const outputRoot = join(root, "dist");
const source = JSON.parse(await readFile(sourcePath, "utf8"));

const HEX = /^#[0-9a-f]{6}$/;
const REQUIRED_PALETTE = [
  "black", "base", "mantle", "surface", "overlay", "overlay_high", "text", "subtext",
  "muted", "disabled", "rose", "rose_bright", "rose_dim", "orchid", "blue", "aqua",
  "green", "yellow", "amber", "red", "search", "search_current", "diff_add", "diff_delete",
  "diff_change", "diff_text", "diff_add_line", "diff_delete_line",
];

for (const key of REQUIRED_PALETTE) {
  if (!HEX.test(source.palette[key] ?? "")) throw new Error(`palette.${key} must be a lowercase six-digit hex color`);
}

function resolveColor(value) {
  if (HEX.test(value)) return value;
  const match = /^palette\.([a-z0-9_]+)$/.exec(value);
  if (!match || !source.palette[match[1]]) throw new Error(`Unknown color reference: ${value}`);
  return source.palette[match[1]];
}

function rgb(hex) {
  return [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16));
}

function rgbString(hex) {
  return rgb(hex).join(", ");
}

function cssName(key) {
  return key.replaceAll("_", "-");
}

function camelName(key) {
  return key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

function resolveObject(object) {
  return Object.fromEntries(Object.entries(object).map(([key, value]) => [key, resolveColor(value)]));
}

const semantic = resolveObject(source.semantic);
const terminal = {
  normal: resolveObject(source.terminal.normal),
  bright: resolveObject(source.terminal.bright),
};
const rgbPalette = Object.fromEntries(Object.entries(source.palette).map(([key, value]) => [key, rgbString(value)]));
const resolved = {
  name: source.name,
  slug: source.slug,
  variant: source.variant,
  palette: source.palette,
  rgb: rgbPalette,
  semantic,
  terminal,
  xterm256: source.xterm256,
};

const jsObject = {
  name: resolved.name,
  slug: resolved.slug,
  variant: resolved.variant,
  palette: Object.fromEntries(Object.entries(resolved.palette).map(([key, value]) => [camelName(key), value])),
  rgb: Object.fromEntries(Object.entries(resolved.rgb).map(([key, value]) => [camelName(key), value])),
  semantic: Object.fromEntries(Object.entries(resolved.semantic).map(([key, value]) => [camelName(key), value])),
  terminal: resolved.terminal,
  xterm256: Object.fromEntries(Object.entries(resolved.xterm256).map(([key, value]) => [camelName(key), value])),
};

const sisyphus = {
  canvas: source.palette.base,
  shell: source.palette.mantle,
  surfaceCard: source.palette.surface,
  surfaceRaised: source.palette.overlay,
  surfaceActive: source.palette.overlay_high,
  borderSubtle: source.palette.overlay,
  borderStrong: source.palette.overlay_high,
  textPrimary: source.palette.text,
  textSecondary: source.palette.subtext,
  textMuted: source.palette.muted,
  textDisabled: source.palette.disabled,
  accent: source.palette.rose,
  accentStrong: source.palette.rose_bright,
  accentSubtle: source.palette.rose_dim,
  onAccent: source.palette.black,
  statusInfo: source.palette.blue,
  statusSuccess: source.palette.green,
  statusWarning: source.palette.amber,
  statusDanger: source.palette.red,
};

const cssVariables = Object.entries(source.palette)
  .map(([key, value]) => `  --nr-${cssName(key)}: ${value};`)
  .join("\n");
const cssRgbVariables = Object.entries(source.palette)
  .map(([key, value]) => `  --nr-${cssName(key)}-rgb: ${rgb(value).join(" ")};`)
  .join("\n");
const semanticVariables = Object.entries(semantic)
  .map(([key, value]) => `  --nr-${cssName(key)}: ${value};`)
  .join("\n");

// authentik brand CSS. authentik injects brand CSS both as a document-level
// <style> (escaped with Django's json_script escapes, so "<", ">" and "&" are
// forbidden) and as an adopted stylesheet inside every web component shadow
// root. Colors map Nocturne Rose onto authentik's PatternFly 4 variables for
// the dark theme only; users who explicitly pick the light theme keep stock
// authentik light styles.
const authentikNeutrals = {
  "black-50": source.palette.text,
  "black-100": terminal.normal.white,
  "black-200": source.palette.subtext,
  "black-300": source.palette.muted,
  "black-400": source.palette.disabled,
  "black-500": source.palette.overlay_high,
  "black-600": source.palette.overlay,
  "black-700": source.palette.surface,
  "black-800": source.palette.mantle,
  "black-850": source.palette.mantle,
  "black-900": source.palette.base,
  "black-1000": source.palette.black,
  white: source.palette.text,
};

const authentikDark = {
  "color-scheme": "dark",

  "--ak-accent": "var(--nr-rose)",
  "--ak-dark-foreground": "var(--nr-text)",
  "--ak-dark-background": "var(--nr-black)",
  "--ak-dark-background-light": "var(--nr-mantle)",
  "--ak-dark-background-lighter": "var(--nr-overlay)",
  "--ak-global--background-color": "var(--nr-base)",
  "--ak-global--BackgroundColorContrast--100": "var(--nr-text)",
  "--ak-global--palette--blue-300": "var(--nr-rose)",
  "--pf-v4-global--palette--blue-300": "var(--nr-rose)",
  "--ak-c-login__main--BackgroundColor": "var(--nr-surface)",
  "--ak-c-login__main--Color": "var(--nr-text)",
  "--ak-c-login__footer--Color": "var(--nr-subtext)",

  ...Object.fromEntries(Object.entries(authentikNeutrals).map(([key, value]) => [`--pf-global--palette--${key}`, value])),
  "--pf-global--palette--blue-50": "var(--nr-subtext)",
  "--pf-global--palette--blue-200": "var(--nr-rose-bright)",
  "--pf-global--palette--blue-300": "var(--nr-rose)",
  "--pf-global--palette--cyan-100": "var(--nr-aqua)",
  "--pf-global--palette--cyan-200": "var(--nr-aqua)",
  "--pf-global--palette--green-50": "var(--nr-green)",
  "--pf-global--palette--red-50": terminal.bright.red,
  "--pf-global--palette--red-100": "var(--nr-red)",
  "--pf-global--palette--red-200": terminal.bright.red,

  "--pf-global--BackgroundColor--100": "var(--nr-surface)",
  "--pf-global--BackgroundColor--150": "var(--nr-overlay)",
  "--pf-global--BackgroundColor--200": "var(--nr-base)",
  "--pf-global--BackgroundColor--300": "var(--nr-overlay)",
  "--pf-global--BackgroundColor--400": "var(--nr-overlay-high)",
  "--pf-global--BackgroundColor--light-100": "var(--nr-surface)",
  "--pf-global--BackgroundColor--light-200": "var(--nr-base)",
  "--pf-global--BackgroundColor--light-300": "var(--nr-overlay)",
  "--pf-global--BackgroundColor--light-400": "var(--nr-overlay-high)",
  "--pf-global--BackgroundColor--dark-100": "var(--nr-surface)",
  "--pf-global--BackgroundColor--dark-200": "var(--nr-base)",
  "--pf-global--BackgroundColor--dark-300": "var(--nr-overlay)",
  "--pf-global--BackgroundColor--dark-400": "var(--nr-overlay-high)",
  "--pf-global--BackgroundColor--dark-transparent-100": "rgb(var(--nr-black-rgb) / 0.62)",
  "--pf-global--BackgroundColor--dark-transparent-200": "rgb(var(--nr-black-rgb) / 0.32)",

  "--pf-global--BorderColor--100": "var(--nr-overlay-high)",
  "--pf-global--BorderColor--200": "var(--nr-disabled)",
  "--pf-global--BorderColor--300": "var(--nr-overlay)",
  "--pf-global--BorderColor--400": "var(--nr-muted)",
  "--pf-global--BorderColor--dark-100": "var(--nr-overlay-high)",
  "--pf-global--BorderColor--light-100": "var(--nr-overlay-high)",

  "--pf-global--Color--100": "var(--nr-text)",
  "--pf-global--Color--200": "var(--nr-subtext)",
  "--pf-global--Color--300": "var(--nr-subtext)",
  "--pf-global--Color--400": "var(--nr-muted)",
  "--pf-global--Color--light-100": "var(--nr-text)",
  "--pf-global--Color--light-200": "var(--nr-subtext)",
  "--pf-global--Color--light-300": "var(--nr-overlay-high)",
  "--pf-global--Color--dark-100": "var(--nr-text)",
  "--pf-global--Color--dark-200": "var(--nr-subtext)",
  "--pf-global--Color--dark-300": "var(--nr-muted)",

  "--pf-global--primary-color--100": "var(--nr-rose)",
  "--pf-global--primary-color--200": "var(--nr-rose-bright)",
  "--pf-global--primary-color--300": "var(--nr-rose)",
  "--pf-global--primary-color--light-100": "var(--nr-rose)",
  "--pf-global--primary-color--dark-100": "var(--nr-rose)",
  "--pf-global--secondary-color--100": "var(--nr-subtext)",
  "--pf-global--active-color--100": "var(--nr-rose)",
  "--pf-global--active-color--200": "var(--nr-rose-dim)",
  "--pf-global--active-color--300": "var(--nr-rose-bright)",
  "--pf-global--active-color--400": "var(--nr-rose-bright)",
  "--pf-global--link--Color": "var(--nr-rose)",
  "--pf-global--link--Color--hover": "var(--nr-rose-bright)",
  "--pf-global--link--Color--visited": "var(--nr-orchid)",
  "--pf-global--link--Color--light": "var(--nr-rose)",
  "--pf-global--link--Color--light--hover": "var(--nr-rose-bright)",
  "--pf-global--link--Color--dark": "var(--nr-rose)",
  "--pf-global--link--Color--dark--hover": "var(--nr-rose-bright)",

  "--pf-global--default-color--100": "var(--nr-aqua)",
  "--pf-global--default-color--200": "var(--nr-aqua)",
  "--pf-global--default-color--300": "var(--nr-aqua)",
  "--pf-global--success-color--100": "var(--nr-green)",
  "--pf-global--success-color--200": "var(--nr-green)",
  "--pf-global--info-color--100": "var(--nr-blue)",
  "--pf-global--info-color--200": "var(--nr-blue)",
  "--pf-global--warning-color--100": "var(--nr-amber)",
  "--pf-global--warning-color--200": "var(--nr-yellow)",
  "--pf-global--danger-color--100": "var(--nr-red)",
  "--pf-global--danger-color--200": terminal.bright.red,
  "--pf-global--danger-color--300": "var(--nr-red)",

  "--pf-global--disabled-color--100": "var(--nr-muted)",
  "--pf-global--disabled-color--200": "var(--nr-overlay)",
  "--pf-global--disabled-color--300": "var(--nr-muted)",
  "--pf-global--icon--Color--light": "var(--nr-subtext)",
  "--pf-global--icon--Color--dark": "var(--nr-subtext)",
};

// PatternFly declares component variables on the component element itself, so
// an inherited value from the root never wins; these need a matching selector.
const authentikPrimaryButton = {
  "--pf-c-button--m-primary--Color": "var(--nr-black)",
  "--pf-c-button--m-primary--BackgroundColor": "var(--nr-rose)",
  "--pf-c-button--m-primary--hover--Color": "var(--nr-black)",
  "--pf-c-button--m-primary--hover--BackgroundColor": "var(--nr-rose-bright)",
  "--pf-c-button--m-primary--focus--Color": "var(--nr-black)",
  "--pf-c-button--m-primary--focus--BackgroundColor": "var(--nr-rose-bright)",
  "--pf-c-button--m-primary--active--Color": "var(--nr-black)",
  "--pf-c-button--m-primary--active--BackgroundColor": "var(--nr-rose-bright)",
};

function cssRule(selector, declarations) {
  const body = Object.entries(declarations).map(([key, value]) => `  ${key}: ${value};`).join("\n");
  return `${selector} {\n${body}\n}\n`;
}

const authentikCss = [
  "/* Code generated from Nocturne Rose. DO NOT EDIT. */",
  "/* Dark-theme color mapping for authentik (PatternFly 4). Structural overrides belong to the consumer. */",
  `:root {\n${cssVariables}\n${cssRgbVariables}\n}\n`,
  cssRule('html[data-theme="dark"]', authentikDark),
  cssRule('html[data-theme="dark"] .pf-c-button.pf-m-primary,\n:host([theme="dark"]) .pf-c-button.pf-m-primary', authentikPrimaryButton),
].join("\n");

if (/[<>&]/.test(authentikCss)) {
  throw new Error("authentik CSS must not contain '<', '>' or '&': authentik escapes brand CSS with JSON escapes that are invalid in CSS");
}

const generated = new Map([
  ["nocturne-rose.json", `${JSON.stringify(resolved, null, 2)}\n`],
  ["nocturne-rose.css", `/* Code generated from tokens/nocturne-rose.json. DO NOT EDIT. */\n:root {\n${cssVariables}\n${cssRgbVariables}\n${semanticVariables}\n}\n`],
  ["nocturne-rose.js", `// Code generated from tokens/nocturne-rose.json. DO NOT EDIT.\nexport const nocturneRose = ${JSON.stringify(jsObject, null, 2)};\nexport const { palette, rgb, semantic, terminal, xterm256 } = nocturneRose;\nexport default nocturneRose;\n`],
  ["nocturne-rose.d.ts", `export type HexColor = \`#\${string}\`;\nexport interface NocturneRoseTheme {\n  readonly name: string;\n  readonly slug: string;\n  readonly variant: "dark";\n  readonly palette: Readonly<Record<string, HexColor>>;\n  readonly rgb: Readonly<Record<string, string>>;\n  readonly semantic: Readonly<Record<string, HexColor>>;\n  readonly terminal: Readonly<Record<"normal" | "bright", Readonly<Record<string, HexColor>>>>;\n  readonly xterm256: Readonly<Record<string, string>>;\n}\nexport declare const nocturneRose: NocturneRoseTheme;\nexport declare const palette: NocturneRoseTheme["palette"];\nexport declare const rgb: NocturneRoseTheme["rgb"];\nexport declare const semantic: NocturneRoseTheme["semantic"];\nexport declare const terminal: NocturneRoseTheme["terminal"];\nexport declare const xterm256: NocturneRoseTheme["xterm256"];\nexport default nocturneRose;\n`],
  ["sisyphus/package.json", `${JSON.stringify({
    name: "@nocturne-rose/sisyphus",
    version: "1.0.0",
    private: true,
    type: "module",
    exports: {
      ".": { types: "./index.d.ts", default: "./index.js" },
      "./theme.css": "./theme.css",
      "./tokens.json": "./tokens.json",
    },
  }, null, 2)}\n`],
  ["sisyphus/tokens.json", `${JSON.stringify(sisyphus, null, 2)}\n`],
  ["sisyphus/index.js", `// Code generated from Nocturne Rose. DO NOT EDIT.\nexport const sisyphus = ${JSON.stringify(sisyphus, null, 2)};\nexport default sisyphus;\n`],
  ["sisyphus/index.d.ts", `export declare const sisyphus: Readonly<{\n${Object.keys(sisyphus).map((key) => `  ${key}: \`#\${string}\`;`).join("\n")}\n}>;\nexport default sisyphus;\n`],
  ["sisyphus/theme.css", `/* Code generated from Nocturne Rose. DO NOT EDIT. */\n:root {\n  color-scheme: dark;\n  --canvas: ${sisyphus.canvas};\n  --shell: ${sisyphus.shell};\n  --surface-card: ${sisyphus.surfaceCard};\n  --surface-raised: ${sisyphus.surfaceRaised};\n  --surface-active: ${sisyphus.surfaceActive};\n  --border-subtle: ${sisyphus.borderSubtle};\n  --border-strong: ${sisyphus.borderStrong};\n  --text-primary: ${sisyphus.textPrimary};\n  --text-secondary: ${sisyphus.textSecondary};\n  --text-muted: ${sisyphus.textMuted};\n  --text-disabled: ${sisyphus.textDisabled};\n  --accent: ${sisyphus.accent};\n  --accent-strong: ${sisyphus.accentStrong};\n  --accent-subtle: ${sisyphus.accentSubtle};\n  --accent-tint: color-mix(in srgb, ${sisyphus.accent} 12%, ${sisyphus.surfaceCard});\n  --on-accent: ${sisyphus.onAccent};\n  --focus-ring: ${sisyphus.accent};\n  --status-info: ${sisyphus.statusInfo};\n  --status-success: ${sisyphus.statusSuccess};\n  --status-warning: ${sisyphus.statusWarning};\n  --status-danger: ${sisyphus.statusDanger};\n  --status-info-tint: color-mix(in srgb, ${sisyphus.statusInfo} 12%, ${sisyphus.surfaceCard});\n  --status-success-tint: color-mix(in srgb, ${sisyphus.statusSuccess} 12%, ${sisyphus.surfaceCard});\n  --status-warning-tint: color-mix(in srgb, ${sisyphus.statusWarning} 12%, ${sisyphus.surfaceCard});\n  --status-danger-tint: color-mix(in srgb, ${sisyphus.statusDanger} 12%, ${sisyphus.surfaceCard});\n  --due-overdue: var(--status-danger);\n  --due-today: var(--status-warning);\n  --due-upcoming: var(--text-secondary);\n  --shadow-overlay: 0 8px 24px rgb(0 0 0 / 0.5);\n  --motion-fast: 120ms;\n  --motion-base: 200ms;\n  --motion-overlay: 250ms;\n  --ease-out: cubic-bezier(0.32, 0.72, 0, 1);\n  --ease-spring: cubic-bezier(0.15, 1, 0.3, 1);\n  --font-ui: system-ui, -apple-system, "Segoe UI", sans-serif;\n  --font-mono: ui-monospace, "SF Mono", monospace;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  :root {\n    --motion-fast: 0ms;\n    --motion-base: 0ms;\n    --motion-overlay: 0ms;\n  }\n}\n`],
  ["homepage/nocturne-rose.css", `/* Code generated from Nocturne Rose. DO NOT EDIT. */\n:root {\n${cssVariables}\n${cssRgbVariables}\n  --nr-watchtower-glow: rgb(var(--nr-blue-rgb) / 0.32);\n  --nr-watchtower-edge: rgb(var(--nr-rose-rgb) / 0.28);\n}\n`],
  ["authentik/nocturne-rose.css", authentikCss],
  ["vivaldi/settings.json", `${JSON.stringify({
    accentFromPage: false,
    accentOnWindow: false,
    accentSaturationLimit: 0.5,
    alpha: 1,
    backgroundImage: "",
    backgroundPosition: "stretch",
    blur: 0,
    colorAccentBg: source.palette.rose,
    colorBg: source.palette.mantle,
    colorFg: source.palette.text,
    colorHighlightBg: source.palette.rose,
    colorWindowBg: source.palette.base,
    contrast: 0,
    dimBlurred: false,
    engineVersion: 1,
    id: "d9a234e3-ed06-43fa-9c7e-2e9618fe116e",
    name: source.name,
    preferSystemAccent: false,
    radius: 8,
    simpleScrollbar: true,
    transparencyTabBar: false,
    transparencyTabs: false,
    url: "",
    version: 1,
  }, null, 3)}\n`],
]);

generated.set("vivaldi/nocturne-rose.zip", zipFile("settings.json", generated.get("vivaldi/settings.json")));

// Each adapter is a native application file with palette placeholders. Its
// relative path is also its output path, so a dist diff identifies affected apps.
async function addAdapters(directory, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name, "en"))) {
    const path = join(directory, entry.name);
    const output = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      await addAdapters(path, output);
    } else if (entry.name.endsWith(".tmpl")) {
      const template = await readFile(path, "utf8");
      const destination = output.slice(0, -5);
      if (generated.has(destination)) throw new Error(`Duplicate output: ${destination}`);
      try {
        generated.set(destination, renderTemplate(template, resolved));
      } catch (error) {
        throw new Error(`${output}: ${error.message}`, { cause: error });
      }
    } else {
      if (generated.has(output)) throw new Error(`Duplicate output: ${output}`);
      generated.set(output, await readFile(path, "utf8"));
    }
  }
}

await addAdapters(join(root, "adapters"));

async function writeOutputs(base) {
  for (const [path, content] of generated) {
    const destination = join(base, path);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, content);
  }
}

if (check) {
  const mismatches = [];
  async function checkUnexpected(directory, prefix = "") {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await checkUnexpected(join(directory, entry.name), path);
      else if (!generated.has(path)) mismatches.push(`${path} has no source; remove the retired output`);
    }
  }
  await checkUnexpected(outputRoot);
  for (const [path, content] of generated) {
    const expected = Buffer.from(content);
    let actual;
    try {
      actual = await readFile(join(root, "dist", path));
    } catch {
      mismatches.push(`${path} is missing`);
      continue;
    }
    if (!isDeepStrictEqual(actual, expected)) mismatches.push(`${path} is stale`);
  }
  if (mismatches.length) throw new Error(`Generated artifacts are out of date:\n${mismatches.join("\n")}\nRun npm run build.`);
  console.log(`Verified ${generated.size} generated artifacts.`);
} else {
  await writeOutputs(outputRoot);
  console.log(`Generated ${generated.size} artifacts in ${relative(process.cwd(), outputRoot) || "dist"}.`);
}
