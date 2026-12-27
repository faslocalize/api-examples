// How it works: https://faslocalize.com/docs/files
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { translate } from "./fas.mjs";

const [from, to] = process.argv.slice(2);
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const source = read(from);
const have = existsSync(to) ? read(to) : {};

// Vietnamese has one plural form: where i18next has an _other,
// the _one, _few ... are left out.
const needed = (node) => (key) => {
  const plural = key.match(/^(.*)_(zero|one|two|few|many)$/);
  return !plural || !(plural[1] + "_other" in node);
};
const walk = (node, had, path, text) => {
  if (typeof node === "string") return text(node, had, path.join("."));
  if (!node || typeof node !== "object") return node;
  const into = (key) => walk(node[key], had?.[key], [...path, key], text);
  if (Array.isArray(node)) return node.map((x, i) => into(i) ?? x);
  const keys = Object.keys(node).filter(needed(node));
  return Object.fromEntries(keys.map((key) => [key, into(key)]));
};

// What the Vietnamese file already has stays. Only the rest is sent.
const lines = [];
walk(source, have, [], (text, had, id) => {
  if (text.trim() && !had) lines.push({ id, source: text });
});
const vietnamese = await translate(lines);

// A line that failed is left out, so the next run sends it again.
const result = walk(source, have, [], (text, had, id) =>
  had || !text.trim() ? had || text : vietnamese.get(id),
);
mkdirSync(dirname(to), { recursive: true });
writeFileSync(to, JSON.stringify(result, null, 2) + "\n");
