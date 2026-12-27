// How it works: https://faslocalize.com/docs/placeholders
import { translate as send } from "./fas.mjs";

// Take the lines your texts need.
const MARKS = [
  /(?<![\w:/])[:@][A-Za-z_]\w*/, // Laravel :name, Drupal @name
  /(?<![\w%])%[a-z_]\w{2,}/, // Drupal %name
  /<%[\s\S]*?%>|\{%[\s\S]*?%\}/, // server templates
  /\*\|[^|]+\|\*|\[\[[^\]]+\]\]/, // newsletters, mail merges
  /\[[^\]]+\](?!\()/, // [NAME] and shortcodes
];
const ANY = new RegExp(MARKS.map((mark) => mark.source).join("|"), "g");

// ":count items" travels as "{count} items". restore() turns it back.
export function protect(text) {
  const marks = new Map();
  const source = text.replace(ANY, (mark) => {
    let name = mark.match(/\w+/g)?.join("_") ?? "mark";
    const other = () => marks.has(name) && marks.get(name) !== mark;
    while (other() || text.includes("{" + name + "}")) name += "_";
    marks.set(name, mark);
    return "{" + name + "}";
  });
  const back = (all, name) => marks.get(name) ?? all;
  return { source, restore: (target) => target.replace(/\{(\w+)\}/g, back) };
}

// The same call as in fas.mjs, so your script only changes its import.
export async function translate(lines, sourceLang) {
  const swapped = lines.map((line) => ({ line, ...protect(line.source) }));
  const vietnamese = await send(
    swapped.map(({ line, source }) => ({ ...line, source })),
    sourceLang,
  );
  for (const { line, restore } of swapped) {
    const text = vietnamese.get(line.id);
    if (text) vietnamese.set(line.id, restore(text));
  }
  return vietnamese;
}
