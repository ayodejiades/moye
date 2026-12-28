/** What the paper sheets share: Moye's letters and boxes, on A4, in ink that survives a black and white printer. */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const data = (path: string, type: string) => `data:${type};base64,${readFileSync(join(process.cwd(), path)).toString("base64")}`;

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const box = `<i class="box"></i>`;
export const line = (label: string) => `<p class="line"><span>${label}</span></p>`;
export const choice = (labels: string[]) => `<div class="choice">${labels.map((x) => `<span>${box}${x}</span>`).join("")}</div>`;
export const top = (title: string, under: string) =>
  `<div class="top"><img src="${data("public/moyo/read.webp", "image/webp")}" alt=""><div><h1>${title}</h1><p class="big">${under}</p></div></div>`;

const css = `${["extended", "accents", "latin"].map((f) => `@font-face{font-family:${f};font-weight:100 900;src:url(${data(`app/fonts/lexend-${f}.woff2`, "font/woff2")})}`).join("\n")}
*{box-sizing:border-box}body{margin:0;font:400 9pt/1.35 latin,extended,accents;color:#2b1a3d}h1{font-size:22pt;line-height:1.2;margin:0}h2{font-size:15pt;margin:0 0 4pt}h3{font-size:11pt;margin:0 0 4pt}p{margin:0 0 8pt}b,th{font-weight:600}
section{break-before:page}.top{display:flex;align-items:center;gap:14pt;margin-bottom:14pt}.top img{width:64pt}.big{font-size:11pt}.big li{margin-bottom:6pt}ol,ul{padding-left:18pt;margin:0 0 12pt}
table{width:calc(100% - 1pt);border-collapse:collapse;table-layout:fixed}td,thead th{border:.6pt solid #8d8398;padding:4pt;vertical-align:top;text-align:left}thead th{font-size:8.5pt}tr{break-inside:avoid}
.box{display:inline-block;width:12pt;height:12pt;border:1pt solid #2b1a3d;border-radius:2pt;vertical-align:-2pt}.tick .box,.choice .box{margin-right:6pt}.tick{margin-bottom:5pt;break-inside:avoid}
.line{display:flex;margin:0 0 15pt}.line::after{content:"";flex:1;border-bottom:.8pt solid #2b1a3d;margin-left:6pt}.rule{border-bottom:.8pt solid #2b1a3d;height:22pt}.choice{display:flex;gap:20pt;margin-bottom:14pt}.ask{margin:0 0 5pt;font-weight:600}`;

export async function printSheet({ title, body, foot, file, extra = "" }: { title: string; body: string; foot: string; file: string; extra?: string }) {
  const browser = await chromium.launch(process.env.MOYE_CHROME ? { executablePath: process.env.MOYE_CHROME } : {});
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html lang="en-NG"><meta charset="utf-8"><title>${title}</title><style>${css}${extra}</style><body>${body}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const footer = `<div style="width:100%;padding:0 12mm;font:7pt Helvetica;color:#5d516a;display:flex;justify-content:space-between"><span>${foot}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`;
  const pdf = await page.pdf({ format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: footer, margin: { top: "10mm", bottom: "13mm", left: "12mm", right: "12mm" } });
  await browser.close();
  writeFileSync(join(process.cwd(), file), pdf);
}
