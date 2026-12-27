// Renders captured terminal output (ANSI colours kept) into a terminal-window PNG.
import { chromium } from "@playwright/test";
import fs from "node:fs";
const C = ["#1e1e1e","#f14c4c","#23d18b","#e5e510","#3b8eea","#d670d6","#29b8db","#e5e5e5"];
const BR = ["#666","#f14c4c","#23d18b","#f5f543","#3b8eea","#d670d6","#29b8db","#fff"];
const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
function ansi(src) {
  let st = {}, html = "", open = false;
  const parts = src.replace(/\r/g, "").split(/(\x1b\[[0-9;]*[A-Za-z])/);
  for (const p of parts) {
    const m = p.match(/^\x1b\[([0-9;]*)([A-Za-z])$/);
    if (!m) { if (p) html += `<span style="${css(st)}">${esc(p)}</span>`; continue; }
    if (m[2] !== "m") continue;
    const codes = (m[1] || "0").split(";").map(Number);
    for (let i = 0; i < codes.length; i++) {
      const c = codes[i];
      if (c === 0) st = {};
      else if (c === 1) st.b = 1; else if (c === 2) st.dim = 1; else if (c === 22) { st.b = 0; st.dim = 0; }
      else if (c === 3) st.i = 1; else if (c === 23) st.i = 0;
      else if (c >= 30 && c <= 37) st.fg = C[c - 30]; else if (c >= 90 && c <= 97) st.fg = BR[c - 90]; else if (c === 39) st.fg = null;
      else if (c >= 40 && c <= 47) st.bg = c === 40 ? "#000" : C[c - 40]; else if (c >= 100 && c <= 107) st.bg = BR[c - 100]; else if (c === 49) st.bg = null;
      else if ((c === 38 || c === 48) && codes[i + 1] === 5) { i += 2; }
      else if ((c === 38 || c === 48) && codes[i + 1] === 2) { const col = `rgb(${codes[i+2]},${codes[i+3]},${codes[i+4]})`; c === 38 ? st.fg = col : st.bg = col; i += 4; }
    }
  }
  return html;
}
function css(s) {
  return [s.fg && `color:${s.fg}`, s.bg && `background:${s.bg};color:${s.fg||"#fff"}`, s.b && "font-weight:700", s.dim && "opacity:.6", s.i && "font-style:italic"].filter(Boolean).join(";");
}
const [,, input, output, title, command] = process.argv;
let text = fs.readFileSync(input, "utf8").replace(/\s+$/, "");
const page = `<html><body style="margin:0;background:#fff;padding:0">
<div id=w style="width:${process.env.TW||1100}px;background:#1e1e1e;border-radius:10px;overflow:hidden;font:13.5px/1.5 Menlo,'SF Mono',monospace;color:#d4d4d4">
<div style="background:#323232;padding:9px 14px;font:13px -apple-system,Helvetica;color:#ccc;display:flex;align-items:center;gap:8px">
<span style="width:12px;height:12px;border-radius:6px;background:#ff5f57;display:inline-block"></span>
<span style="width:12px;height:12px;border-radius:6px;background:#febc2e;display:inline-block"></span>
<span style="width:12px;height:12px;border-radius:6px;background:#28c840;display:inline-block"></span>
<span style="margin-left:10px">${esc(title)}</span></div>
<pre style="margin:0;padding:16px 20px;white-space:pre-wrap;word-break:break-all"><span style="color:#29b8db">cypher@MacBook toolbox %</span> ${esc(command)}
${ansi(text)}</pre></div></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: Number(process.env.TW||1100), height: 600 } });
await p.setContent(page);
await p.locator("#w").screenshot({ path: output });
await b.close();
