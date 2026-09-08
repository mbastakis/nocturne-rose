// Application adapters use token placeholders, never consumer configuration or
// workstation state. Keep the renderer deliberately small and deterministic.
export function renderTemplate(template, tokens) {
  const rendered = template.replace(/\{\{([\s\S]*?)\}\}/g, (_, expression) => {
    const match = /^\s*([\w.]+)(?:\s*\|\s*(\w+))?\s*$/.exec(expression);
    if (!match) throw new Error(`Invalid theme placeholder: ${expression}`);
    const [, path, format] = match;
    const value = path.split(".").reduce((value, key) =>
      value && Object.hasOwn(value, key) ? value[key] : undefined, tokens);
    if (typeof value !== "string") throw new Error(`Unknown theme token: ${path}`);
    if (["hex", "rgb", "argb", "rgb01"].includes(format) && !/^#[0-9a-f]{6}$/.test(value)) {
      throw new Error(`${path} must be a six-digit color for ${format}`);
    }
    switch (format) {
      case undefined: return value;
      case "hex": return value.replace(/^#/, "");
      case "json": return JSON.stringify(value);
      case "rgb": return [1, 3, 5].map(offset => parseInt(value.slice(offset, offset + 2), 16)).join(" ");
      case "argb": return `0xff${value.replace(/^#/, "")}`;
      case "id": return value.replaceAll("-", "_");
      case "rgb01": return [1, 3, 5].map(offset => (parseInt(value.slice(offset, offset + 2), 16) / 255).toFixed(6)).join(" ");
      default: throw new Error(`Unknown theme token format: ${format}`);
    }
  });
  if (rendered.includes("{{")) throw new Error("Unclosed theme placeholder");
  return rendered;
}
