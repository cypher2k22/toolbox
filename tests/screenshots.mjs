// Captures the report figures from the running production build (http://localhost:3100)
import { chromium } from "@playwright/test";
import path from "node:path";
const out = (f) => path.join(import.meta.dirname, "..", "evidence", "screens", f);
const fx = (f) => path.join(import.meta.dirname, "fixtures", f);
const B = "http://localhost:3100";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const settle = () => page.waitForTimeout(900);

await page.goto(B + "/"); await settle();
await page.screenshot({ path: out("fig02_home.png") });

await page.goto(B + "/tools/merge-pdf");
await page.locator('input[type="file"]').first().setInputFiles([fx("report-a-2pages.pdf"), fx("report-b-3pages.pdf")]);
await page.getByText("2 files selected").waitFor();
await page.getByText("Files to Merge").scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, -120)); await settle();
await page.screenshot({ path: out("fig03_merge.png") });

await page.goto(B + "/tools/case-converter");
await page.getByPlaceholder(/type or paste/i).fill("it's john's book");
await page.getByRole("button", { name: "Title Case" }).click();
await page.evaluate(() => window.scrollTo(0, 0)); await settle();
await page.screenshot({ path: out("fig08_case_fixed.png") });

await page.goto(B + "/tools/split-pdf");
await page.locator('input[type="file"]').first().setInputFiles(fx("ten-pages.pdf"));
await page.getByText("10 pages").waitFor();
await page.getByPlaceholder("e.g., 1-3").fill("1-3, 5");
await page.getByRole("button", { name: "Extract Pages" }).click();
await page.getByText("Success!").waitFor();
await page.getByText("Pages to Extract").scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, -250)); await settle();
await page.screenshot({ path: out("fig15_split.png") });

await page.goto(B + "/login?registered=true"); await settle();
await page.screenshot({ path: out("fig16_registered.png") });

await page.emulateMedia({ colorScheme: "dark" });
await page.goto(B + "/tools/word-counter");
await page.evaluate(() => localStorage.setItem("theme", "dark")); await page.reload();
await page.getByPlaceholder(/start typing/i).fill("ToolBox is a free web-based toolkit. It processes files in the browser!\n\nNo uploads are needed.");
await page.evaluate(() => window.scrollTo(0, 150)); await settle();
await page.screenshot({ path: out("fig17_wordcounter_dark.png") });
await ctx.close();

const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const mp = await m.newPage();
await mp.goto(B + "/"); await mp.waitForTimeout(900);
await mp.screenshot({ path: out("fig18_mobile.png") });

// Figure 12 at high resolution: log in with the QA user, open the header menu
const c2 = await browser.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 2 });
const p2 = await c2.newPage();
await p2.goto(B + "/login");
await p2.getByLabel("Email").fill("kavin.qa@example.com");
await p2.getByLabel("Password", { exact: true }).fill("Test@1234");
await p2.getByRole("button", { name: "Log In", exact: true }).click();
await p2.waitForURL(/dashboard/);
await p2.locator("header").getByRole("button", { name: "Kavin" }).click();
await p2.waitForTimeout(700);
await p2.screenshot({ path: out("fig12_header_fixed.png") });
await browser.close();
console.log("screenshots done");
