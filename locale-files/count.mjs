// How it works: https://faslocalize.com/docs/counting-words
import { readFileSync } from "node:fs";

// Han and kana count as 3, Hangul as 2, everything else as 1.
const HAN_KANA = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const HANGUL = /\p{Script=Hangul}/u;
const weight = (c) => (HAN_KANA.test(c) ? 3 : HANGUL.test(c) ? 2 : 1);
const counted = (text) => [...text].reduce((sum, c) => sum + weight(c), 0);

const texts = [];
const collect = (node) => {
  if (typeof node === "string") texts.push(node);
  else if (node && typeof node === "object") Object.values(node).forEach(collect);
};
for (const file of process.argv.slice(2)) {
  const text = readFileSync(file, "utf8");
  collect(file.endsWith(".json") ? JSON.parse(text) : text.split(/\r?\n/));
}

const full = texts.filter((text) => text.trim());
const characters = full.reduce((sum, text) => sum + counted(text), 0);
const show = (number) => number.toLocaleString("en-US");
console.log(show(full.length), "texts,", show(characters), "characters counted");
console.log(show(Math.ceil(characters / 6)), "words of a plan to translate them");
