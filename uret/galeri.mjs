// Gözle denetim: her tipten, her zorluktan bir soruyu tek sayfada gösterir -> .kalite/galeri-<ad>.html
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const ad = process.argv[2];
const w = {};
new Function("window", readFileSync(new URL(`../docs/${ad}/sorular.js`, import.meta.url), "utf8"))(w);
const gor = new Set();
const sec = [...w.SINAVLAR.flat()].filter((q) => !gor.has(q.tip + q.z) && gor.add(q.tip + q.z)).sort((a, b) => a.tip.localeCompare(b.tip) || a.z - b.z);
const kart = (q) => `<section><h3>${q.id} ${q.tip} z${q.z} — doğru ${"ABCD"[q.d]}</h3><div class="soru"><p class="metin">${q.soru}</p>${q.ezber ? `<div class="gorsel">${q.ezber.h}</div>` : ""}<div class="gorsel">${q.sekil || ""}</div></div><div class="secenekler${q.tip === "hafiza" || q.tip === "sifre" ? " iki" : ""}">${q.sec.map((s, i) => `<div class="sec${i === q.d ? " dogru" : ""}">${s.h}</div>`).join("")}</div></section>`;
mkdirSync(new URL("../.kalite/", import.meta.url), { recursive: true });
writeFileSync(new URL(`../.kalite/galeri-${ad}.html`, import.meta.url), `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="../docs/ortak/stil.css"><style>body{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:8px}section{border:2px solid #999;padding:6px;zoom:.62}</style><body class="${ad === "oyku" ? "kucuk-yas" : ""}">${sec.map(kart).join("")}</body>`);
console.log(sec.length, "örnek");
