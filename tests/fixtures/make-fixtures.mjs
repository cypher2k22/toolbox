import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fs from "node:fs";
const dir = import.meta.dirname + "/";
async function make(name, pages, title) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  for (let i = 1; i <= pages; i++) {
    const p = doc.addPage([595, 842]);
    p.drawText(`${title}`, { x: 60, y: 760, size: 22, font, color: rgb(0.2, 0.2, 0.5) });
    p.drawText(`Page ${i} of ${pages}`, { x: 60, y: 720, size: 40, font });
  }
  fs.writeFileSync(dir + name, await doc.save());
}
await make("report-a-2pages.pdf", 2, "Report A");
await make("report-b-3pages.pdf", 3, "Report B");
await make("ten-pages.pdf", 10, "Ten page document");
fs.writeFileSync(dir + "notes.txt", "These are plain text notes, not a PDF.\n");
console.log("fixtures written");
