import fs from "node:fs";
import path from "node:path";
import { tools } from "@/lib/tools";

describe("Tool catalogue (lib/tools.ts)", () => {
  it("TC-U40 every tool has a unique id and href", () => {
    expect(new Set(tools.map(t => t.id)).size).toBe(tools.length);
    expect(new Set(tools.map(t => t.href)).size).toBe(tools.length);
  });

  it("TC-U41 every href has a matching page in app/tools", () => {
    for (const t of tools) {
      const page = path.join(process.cwd(), "app", t.href, "page.tsx");
      expect(fs.existsSync(page), `${t.href} has no page.tsx`).toBe(true);
    }
  });

  it("TC-U42 every tool has a valid category", () => {
    for (const t of tools) expect(["PDF", "Image", "Text", "Developer"]).toContain(t.category);
  });
});
