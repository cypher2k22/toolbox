# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: integration.spec.ts >> System integration – session and route protection >> SIT-009 header shows the user menu after login
- Location: tests/e2e/integration.spec.ts:83:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('header').getByRole('button', { name: 'Kavin' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('header').getByRole('button', { name: 'Kavin' }) with timeout 5000ms
  - waiting for locator('header').getByRole('button', { name: 'Kavin' })

```

```yaml
- banner:
  - link "ToolBox":
    - /url: /
  - navigation:
    - link "PDF Tools":
      - /url: /#pdf-tools
    - link "Image Tools":
      - /url: /#image-tools
    - link "Text Tools":
      - /url: /#text-tools
    - link "Developer Tools":
      - /url: /#developer-tools
  - link "Log In":
    - /url: /login
  - link "Sign Up":
    - /url: /register
- main:
  - heading "Dashboard" [level=1]
  - paragraph: Welcome back, Kavin Raj
  - button "Logout"
  - heading "Tool History" [level=3]
  - paragraph: View and download your recently processed files.
  - text: Coming Soon
  - heading "Favorites" [level=3]
  - paragraph: Quickly access the tools you use most often.
  - text: Coming Soon
  - heading "ToolBox Pro" [level=3]
  - paragraph: Higher file limits, batch processing, and priority processing.
  - text: Coming Soon
  - heading "Your Authentication is Set Up!" [level=2]
  - paragraph: This is a placeholder dashboard. The authentication infrastructure is ready, and in future phases, this dashboard will be populated with real data, usage tracking, and settings.
  - link "Go to Tools":
    - /url: /
- contentinfo:
  - link "ToolBox":
    - /url: /
  - paragraph: Premium, fast, and free online utilities. Everything you need, processed safely in your browser.
  - heading "Tools" [level=3]
  - list:
    - listitem:
      - link "PDF Tools":
        - /url: /#pdf-tools
    - listitem:
      - link "Image Tools":
        - /url: /#image-tools
    - listitem:
      - link "Text Tools":
        - /url: /#text-tools
    - listitem:
      - link "Developer Tools":
        - /url: /#developer-tools
  - heading "Company" [level=3]
  - list:
    - listitem:
      - link "About ToolBox":
        - /url: /about
    - listitem:
      - link "Contact Us":
        - /url: /contact
  - heading "Legal" [level=3]
  - list:
    - listitem:
      - link "Privacy Policy":
        - /url: /privacy
    - listitem:
      - link "Terms of Service":
        - /url: /terms
  - paragraph: © 2026 ToolBox. All rights reserved.
  - text: All systems operational
- alert: Dashboard
- button "Toggle theme"
- button "Back to top"
```

# Test source

```ts
  1  | import { test, expect, Page } from "@playwright/test";
  2  | import { resetUsers, usersByEmail, sql } from "./db";
  3  | 
  4  | const USER = { name: "Kavin Raj", email: "kavin.qa@example.com", password: "Test@1234" };
  5  | 
  6  | async function register(page: Page, u = USER, confirm = u.password) {
  7  |   await page.goto("/register");
  8  |   await page.getByLabel("Name").fill(u.name);
  9  |   await page.getByLabel("Email").fill(u.email);
  10 |   await page.getByLabel("Password", { exact: true }).fill(u.password);
  11 |   await page.getByLabel("Confirm Password").fill(confirm);
  12 |   await page.getByRole("button", { name: "Sign Up" }).click();
  13 | }
  14 | async function login(page: Page, email = USER.email, password = USER.password) {
  15 |   await page.goto("/login");
  16 |   await page.getByLabel("Email").fill(email);
  17 |   await page.getByLabel("Password", { exact: true }).fill(password);
  18 |   await page.getByRole("button", { name: "Log In", exact: true }).click();
  19 | }
  20 | 
  21 | test.describe.configure({ mode: "serial" });
  22 | test.beforeAll(async () => { await resetUsers(); });
  23 | test.afterAll(async () => { await sql.end(); });
  24 | 
  25 | test.describe("System integration – authentication", () => {
  26 |   test("SIT-001 register with valid data stores a bcrypt hash", async ({ page }) => {
  27 |     await register(page);
  28 |     await expect(page).toHaveURL(/\/login\?registered=true/);
  29 |     await expect(page.getByText("Account created successfully. Please log in.")).toBeVisible();
  30 |     const rows = await usersByEmail(USER.email);
  31 |     expect(rows).toHaveLength(1);
  32 |     expect(rows[0].passwordHash).toMatch(/^\$2b\$10\$/);
  33 |   });
  34 | 
  35 |   test("SIT-002 register with an existing email is rejected", async ({ page }) => {
  36 |     await register(page);
  37 |     await expect(page.getByText("Email is already registered")).toBeVisible();
  38 |     expect(await usersByEmail(USER.email)).toHaveLength(1);
  39 |   });
  40 | 
  41 |   test("SIT-003 mismatched confirm password never reaches the server", async ({ page }) => {
  42 |     const other = { ...USER, email: "mismatch@example.com" };
  43 |     await register(page, other, "Different1");
  44 |     await expect(page.getByText("Passwords do not match")).toBeVisible();
  45 |     expect(await usersByEmail(other.email)).toHaveLength(0);
  46 |   });
  47 | 
  48 |   test("SIT-004 login with a wrong password", async ({ page }) => {
  49 |     await login(page, USER.email, "WrongPass1");
  50 |     await expect(page.getByText("Invalid email or password.")).toBeVisible();
  51 |     await expect(page).toHaveURL(/\/login/);
  52 |   });
  53 | 
  54 |   test("SIT-005 login with valid credentials opens the dashboard", async ({ page }) => {
  55 |     await login(page);
  56 |     await expect(page).toHaveURL(/\/dashboard/);
  57 |     await expect(page.getByText(`Welcome back, ${USER.name}`)).toBeVisible();
  58 |   });
  59 | });
  60 | 
  61 | test.describe("System integration – session and route protection", () => {
  62 |   test("SIT-006 guest is redirected from /dashboard to /login", async ({ page }) => {
  63 |     await page.goto("/dashboard");
  64 |     await expect(page).toHaveURL(/\/login/);
  65 |   });
  66 | 
  67 |   test("SIT-007 logged-in user is redirected from /login to /dashboard", async ({ page }) => {
  68 |     await login(page);
  69 |     await expect(page).toHaveURL(/\/dashboard/);
  70 |     await page.goto("/login");
  71 |     await expect(page).toHaveURL(/\/dashboard/);
  72 |   });
  73 | 
  74 |   test("SIT-008 logout returns home and protects /dashboard again", async ({ page }) => {
  75 |     await login(page);
  76 |     await expect(page).toHaveURL(/\/dashboard/);
  77 |     await page.locator("main").getByRole("button", { name: "Logout" }).click();
  78 |     await expect(page).toHaveURL("http://localhost:3100/");
  79 |     await page.goto("/dashboard");
  80 |     await expect(page).toHaveURL(/\/login/);
  81 |   });
  82 | 
  83 |   test("SIT-009 header shows the user menu after login", async ({ page }) => {
  84 |     await login(page);
  85 |     await expect(page).toHaveURL(/\/dashboard/);
  86 |     await expect(page.getByText(`Welcome back, ${USER.name}`)).toBeVisible();
  87 |     await page.waitForTimeout(1500);
  88 |     await page.screenshot({ path: "evidence/raw/sit009_header.png" });
  89 |     const header = page.locator("header");
> 90 |     await expect(header.getByRole("button", { name: "Kavin" })).toBeVisible({ timeout: 5000 });
     |                                                                 ^ Error: expect(locator).toBeVisible() failed
  91 |     await expect(header.getByRole("link", { name: "Log In" })).toHaveCount(0);
  92 |   });
  93 | });
  94 | 
```