export type HexColor = `#${string}`;
export interface NocturneRoseTheme {
  readonly name: string;
  readonly slug: string;
  readonly variant: "dark";
  readonly palette: Readonly<Record<string, HexColor>>;
  readonly rgb: Readonly<Record<string, string>>;
  readonly semantic: Readonly<Record<string, HexColor>>;
  readonly terminal: Readonly<Record<"normal" | "bright", Readonly<Record<string, HexColor>>>>;
  readonly xterm256: Readonly<Record<string, string>>;
}
export declare const nocturneRose: NocturneRoseTheme;
export declare const palette: NocturneRoseTheme["palette"];
export declare const rgb: NocturneRoseTheme["rgb"];
export declare const semantic: NocturneRoseTheme["semantic"];
export declare const terminal: NocturneRoseTheme["terminal"];
export declare const xterm256: NocturneRoseTheme["xterm256"];
export default nocturneRose;
