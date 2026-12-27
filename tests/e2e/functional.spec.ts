import { test, expect, Page, Download } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import fs from "node:fs";
import path from "node:path";

const fx = (f: string) => path.join(__dirname, "..", "fixtures", f);
const pagesOf = async (d: Download) => (await PDFDocument.load(fs.readFileSync((await d.path())!))).getPageCount();

function collectAlerts(page: Page) {
  const alerts: string[] = [];
  page.on("dialog", d => { alerts.push(d.message()); d.dismiss(); });
  return alerts;
}

async function split(page: Page, range: string, alerts = collectAlerts(page)) {
  await page.goto("/tools/split-pdf");
  await page.locator('input[type="file"]').setInputFiles(fx("ten-pages.pdf"));
  await expect(page.getByText("10 pages")).toBeVisible();
  await page.getByPlaceholder("e.g., 1-3").fill(range);
  await page.getByRole("button", { name: "Extract Pages" }).click();
  return alerts;
}
async function splitAndDownload(page: Page, range: string) {
  await split(page, range);
  const dl = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF" }).click();
  return pagesOf(await dl);
}

test.describe("Functional testing", () => {
  test("FT-001 home page cards open the correct tool pages", async ({ page }) => {
    for (const [name, url] of [["Merge PDF", "/tools/merge-pdf"], ["Word Counter", "/tools/word-counter"], ["JSON Formatter", "/tools/json-formatter"]]) {
      await page.goto("/");
      await page.locator("main").getByRole("link", { name }).first().click();
      await expect(page).toHaveURL(new RegExp(url));
    }
  });

  test("FT-002 merge a 2-page and a 3-page PDF into 5 pages", async ({ page }) => {
    await page.goto("/tools/merge-pdf");
    await page.locator('input[type="file"]').first().setInputFiles([fx("report-a-2pages.pdf"), fx("report-b-3pages.pdf")]);
    await expect(page.getByText("2 files selected")).toBeVisible();
    await page.getByRole("button", { name: "Merge PDFs" }).click();
    const dl = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PDF" }).click();
    const d = await dl;
    expect(d.suggestedFilename()).toBe("merged.pdf");
    expect(await pagesOf(d)).toBe(5);
  });

  test("FT-003 merge button is disabled with only 1 file", async ({ page }) => {
    await page.goto("/tools/merge-pdf");
    await page.locator('input[type="file"]').first().setInputFiles(fx("report-a-2pages.pdf"));
    await expect(page.getByText("1 file selected")).toBeVisible();
    await expect(page.getByRole("button", { name: "Merge PDFs" })).toBeDisabled();
  });

  test("FT-004 a .txt file is rejected by Merge PDF", async ({ page }) => {
    const alerts = collectAlerts(page);
    await page.goto("/tools/merge-pdf");
    await page.locator('input[type="file"]').first().setInputFiles(fx("notes.txt"));
    await expect.poll(() => alerts.join()).toContain("File type must be");
    await expect(page.getByText("Drag & drop PDF files")).toBeVisible();
  });

  test('FT-005 split range "1-3, 5" gives 4 pages', async ({ page }) => {
    expect(await splitAndDownload(page, "1-3, 5")).toBe(4);
  });
  test('FT-006 split first page "1" gives 1 page', async ({ page }) => {
    expect(await splitAndDownload(page, "1")).toBe(1);
  });
  test('FT-007 split last page "10" gives 1 page', async ({ page }) => {
    expect(await splitAndDownload(page, "10")).toBe(1);
  });
  test('FT-008 split range "9-11" is clipped to 2 pages', async ({ page }) => {
    expect(await splitAndDownload(page, "9-11")).toBe(2);
  });
  test('FT-009 split "0" and "11" show a validation alert', async ({ page }) => {
    const alerts = collectAlerts(page);
    for (const r of ["0", "11"]) {
      alerts.length = 0;
      await split(page, r, alerts);
      await expect.poll(() => alerts.join()).toContain("Please enter a valid page range between 1 and 10");
    }
  });

  test("FT-010 convert JPG to PNG", async ({ page }) => {
    await page.goto("/tools/jpg-to-png");
    await page.locator('input[type="file"]').first().setInputFiles(fx("photo.jpg"));
    await page.getByRole("button", { name: "Convert" }).click();
    const dl = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PNG Image" }).click();
    const d = await dl;
    expect(d.suggestedFilename()).toBe("photo_converted.png");
    const sig = fs.readFileSync((await d.path())!).subarray(0, 8);
    expect([...sig]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  });

  test("FT-011 JSON Formatter formats valid JSON", async ({ page }) => {
    await page.goto("/tools/json-formatter");
    const ed = page.getByPlaceholder('{"key": "value"}');
    await ed.fill('{"tool":"ToolBox","tests":23}');
    await expect(page.getByText("Valid JSON")).toBeVisible();
    await page.getByRole("button", { name: "Format / Pretty Print" }).click();
    await expect(ed).toHaveValue('{\n  "tool": "ToolBox",\n  "tests": 23\n}');
  });

  test("FT-012 JSON Formatter marks invalid JSON", async ({ page }) => {
    await page.goto("/tools/json-formatter");
    await page.getByPlaceholder('{"key": "value"}').fill("{tool: ToolBox}");
    await expect(page.getByText("Invalid JSON")).toBeVisible();
  });

  test("FT-013 Word Counter live statistics", async ({ page }) => {
    await page.goto("/tools/word-counter");
    await page.getByPlaceholder(/start typing/i).fill("The quick brown fox jumps. Over the lazy dog!");
    const stat = (l: string) => page.locator("span", { hasText: new RegExp(`^${l}$`) }).locator("xpath=preceding-sibling::span");
    await expect(stat("Words")).toHaveText("9");
    await expect(stat("Sentences")).toHaveText("2");
  });

  test("FT-014 Base64 encode and swap back", async ({ page }) => {
    await page.goto("/tools/base64");
    await page.getByPlaceholder("Enter text to encode...").fill("ToolBox QA");
    const out = page.locator("textarea[readonly]");
    await expect(out).toHaveValue("VG9vbEJveCBRQQ==");
    await page.getByTitle("Swap and toggle mode").click();
    await expect(out).toHaveValue("ToolBox QA");
  });
});
