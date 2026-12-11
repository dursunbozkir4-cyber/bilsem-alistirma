import { readFileSync } from "node:fs";
import { donusum, anahtar } from "./uzay.mjs";
const [ad, bas] = process.argv.slice(2);
const w = {}; new Function("window", readFileSync(new URL(`../docs/${ad}/sorular.js`, import.meta.url), "utf8"))(w);
const sinif = (k) => { const c = k.split(";").map((p) => p.split(".").map(Number)); return [0, 1, 2, 3].map((i) => anahtar(donusum(c, i))).sort()[0]; };
let kotu = 0;
for (const q of w.SINAVLAR.slice(Number(bas)).flat()) if (q.tip === "dondurme" && new Set(q.sec.map((s) => sinif(s.k))).size !== 4) { kotu++; console.log("ÇİFT", q.id); }
console.log(ad, "dondurme dönüş-sınıfı çifti:", kotu);
