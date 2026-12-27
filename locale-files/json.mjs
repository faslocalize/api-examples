// How it works: https://faslocalize.com/docs/files
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { translate } from "./fas.mjs";

const [from, to] = process.argv.slice(2);
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const source = read(from);
const have = existsSync(to) ? read(to) : {};

// Plurals of i18next: Vietnamese words are the same for one and for many, so
// _other is translated and _one gets the same text. A _zero is a text of its own.
const walk = (node, had, path, text) => {
  if (typeof node === "string") return text(node, had, path.join("."));
  if (!node || typeof node !== "object") return node;
  const into = (key) => walk(node[key], had?.[key], [...path, key], text);
  if (Array.isArray(node)) return node.map((x, i) => into(i) ?? x);
  const pairs = Object.keys(node).flatMap((key) => {
    const name = key.match(/^(.*)_(?:one|two|few|many)$/)?.[1];
    if (name && name + "_other" in node) return []; // comes with its _other
    const value = into(key);
    const one = key.replace(/_other$/, "_one");
    if (one === key || !(one in node)) return [[key, value]];
    return [[one, had?.[one] || value], [key, value]];
  });
  return Object.fromEntries(pairs);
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
