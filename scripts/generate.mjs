import { mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = join(root, "tokens/nocturne-rose.json");
const check = process.argv.includes("--check");
const outputRoot = check ? await mkdtemp(join(tmpdir(), "nocturne-rose-")) : join(root, "dist");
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

function yamlScalar(value) {
  return JSON.stringify(value);
}

function yamlObject(object, indent = 0) {
  const prefix = " ".repeat(indent);
  return Object.entries(object).flatMap(([key, value]) => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return [`${prefix}${key}:`, yamlObject(value, indent + 2)];
    }
    return [`${prefix}${key}: ${yamlScalar(value)}`];
  }).join("\n");
}

const cssVariables = Object.entries(source.palette)
  .map(([key, value]) => `  --nr-${cssName(key)}: ${value};`)
  .join("\n");
const cssRgbVariables = Object.entries(source.palette)
  .map(([key, value]) => `  --nr-${cssName(key)}-rgb: ${rgb(value).join(" ")};`)
  .join("\n");
const semanticVariables = Object.entries(semantic)
  .map(([key, value]) => `  --nr-${cssName(key)}: ${value};`)
  .join("\n");

const generated = new Map([
  ["nocturne-rose.json", `${JSON.stringify(resolved, null, 2)}\n`],
  ["nocturne-rose.css", `/* Code generated from tokens/nocturne-rose.json. DO NOT EDIT. */\n:root {\n${cssVariables}\n${cssRgbVariables}\n${semanticVariables}\n}\n`],
  ["nocturne-rose.js", `// Code generated from tokens/nocturne-rose.json. DO NOT EDIT.\nexport const nocturneRose = ${JSON.stringify(jsObject, null, 2)};\nexport const { palette, rgb, semantic, terminal, xterm256 } = nocturneRose;\nexport default nocturneRose;\n`],
  ["nocturne-rose.d.ts", `export type HexColor = \`#\${string}\`;\nexport interface NocturneRoseTheme {\n  readonly name: string;\n  readonly slug: string;\n  readonly variant: "dark";\n  readonly palette: Readonly<Record<string, HexColor>>;\n  readonly rgb: Readonly<Record<string, string>>;\n  readonly semantic: Readonly<Record<string, HexColor>>;\n  readonly terminal: Readonly<Record<"normal" | "bright", Readonly<Record<string, HexColor>>>>;\n  readonly xterm256: Readonly<Record<string, string>>;\n}\nexport declare const nocturneRose: NocturneRoseTheme;\nexport declare const palette: NocturneRoseTheme["palette"];\nexport declare const rgb: NocturneRoseTheme["rgb"];\nexport declare const semantic: NocturneRoseTheme["semantic"];\nexport declare const terminal: NocturneRoseTheme["terminal"];\nexport declare const xterm256: NocturneRoseTheme["xterm256"];\nexport default nocturneRose;\n`],
  ["chezmoi/nocturne-rose.yaml", `# Code generated from nocturne-rose tokens. DO NOT EDIT.\ntheme:\n  active: nocturne-rose\n  catalog:\n    nocturne-rose:\n${yamlObject({ display_name: source.name, variant: source.variant, palette: source.palette, rgb: rgbPalette, semantic, terminal, xterm256: source.xterm256 }, 6)}\n`],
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

async function writeOutputs(base) {
  for (const [path, content] of generated) {
    const destination = join(base, path);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, content);
  }
}

await writeOutputs(outputRoot);

if (check) {
  const mismatches = [];
  for (const [path] of generated) {
    const expected = await readFile(join(outputRoot, path));
    let actual;
    try {
      actual = await readFile(join(root, "dist", path));
    } catch {
      mismatches.push(`${path} is missing`);
      continue;
    }
    if (!isDeepStrictEqual(actual, expected)) mismatches.push(`${path} is stale`);
  }
  await rm(outputRoot, { recursive: true, force: true });
  if (mismatches.length) throw new Error(`Generated artifacts are out of date:\n${mismatches.join("\n")}\nRun npm run build.`);
  console.log(`Verified ${generated.size} generated artifacts.`);
} else {
  console.log(`Generated ${generated.size} artifacts in ${relative(process.cwd(), outputRoot) || "dist"}.`);
}
