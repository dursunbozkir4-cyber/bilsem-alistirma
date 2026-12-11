// Denetim için soruları düz metne döker -> .kalite/
import { readFileSync, writeFileSync } from "node:fs";

const w = {};
new Function("window", readFileSync(new URL(`../docs/${process.argv[2]}/sorular.js`, import.meta.url), "utf8"))(w);
const duz = (s) => String(s || "")
  .replace(/<li>/g, " | ")
  .replace(/<svg[\s\S]*?<\/svg>/g, (m) => {
    const t = [...m.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map((x) => x[1]);
    return t.length ? `[görsel: ${t.join(" ")}]` : "[görsel]";
  })
  .replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ")
  .trim();
const satir = (q) => {
  const sik = q.sec.map((s, i) => `${"ABCD"[i]}${i === q.d ? " (DOĞRU)" : ""}=${s.k.length < 60 ? s.k : "görsel"}`).join("  ");
  const yanlis = q.sec.filter((_, i) => i !== q.d).map((s) => s.n);
  return `${q.id} ${q.tip} z${q.z}\nS: ${duz(q.soru)} ${duz(q.sekil)}${q.ezber ? ` EZBER: ${duz(q.ezber.h)}` : ""}\nŞ: ${sik}\nÇ: ${duz(q.ac.join(" "))}\nY: ${[...new Set(yanlis)].join(" / ")}\n`;
};
const yaz = (ad, liste) => writeFileSync(new URL(`../.kalite/${ad}`, import.meta.url), liste.map(satir).join("\n"));
yaz(`${process.argv[2]}-1-2.txt`, [...w.ALISTIRMA, ...w.SINAVLAR[0], ...w.SINAVLAR[1]]);
yaz(`${process.argv[2]}-son.txt`, w.SINAVLAR.at(-1));
