import { test, expect, Page } from "@playwright/test";
import { resetUsers, usersByEmail, sql } from "./db";

const USER = { name: "Kavin Raj", email: "kavin.qa@example.com", password: "Test@1234" };

async function register(page: Page, u = USER, confirm = u.password) {
  await page.goto("/register");
  await page.getByLabel("Name").fill(u.name);
  await page.getByLabel("Email").fill(u.email);
  await page.getByLabel("Password", { exact: true }).fill(u.password);
  await page.getByLabel("Confirm Password").fill(confirm);
  await page.getByRole("button", { name: "Sign Up" }).click();
}
async function login(page: Page, email = USER.email, password = USER.password) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log In", exact: true }).click();
}

test.describe.configure({ mode: "serial" });
test.beforeAll(async () => { await resetUsers(); });
test.afterAll(async () => { await sql.end(); });

test.describe("System integration – authentication", () => {
  test("SIT-001 register with valid data stores a bcrypt hash", async ({ page }) => {
    await register(page);
    await expect(page).toHaveURL(/\/login\?registered=true/);
    await expect(page.getByText("Account created successfully. Please log in.")).toBeVisible();
    const rows = await usersByEmail(USER.email);
    expect(rows).toHaveLength(1);
    expect(rows[0].passwordHash).toMatch(/^\$2b\$10\$/);
  });

  test("SIT-002 register with an existing email is rejected", async ({ page }) => {
    await register(page);
    await expect(page.getByText("Email is already registered")).toBeVisible();
    expect(await usersByEmail(USER.email)).toHaveLength(1);
  });

  test("SIT-003 mismatched confirm password never reaches the server", async ({ page }) => {
    const other = { ...USER, email: "mismatch@example.com" };
    await register(page, other, "Different1");
    await expect(page.getByText("Passwords do not match")).toBeVisible();
    expect(await usersByEmail(other.email)).toHaveLength(0);
  });

  test("SIT-004 login with a wrong password", async ({ page }) => {
    await login(page, USER.email, "WrongPass1");
    await expect(page.getByText("Invalid email or password.")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("SIT-005 login with valid credentials opens the dashboard", async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(`Welcome back, ${USER.name}`)).toBeVisible();
  });
});

test.describe("System integration – session and route protection", () => {
  test("SIT-006 guest is redirected from /dashboard to /login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("SIT-007 logged-in user is redirected from /login to /dashboard", async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(/\/dashboard/);
    await page.goto("/login");
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("SIT-008 logout returns home and protects /dashboard again", async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(/\/dashboard/);
    await page.locator("main").getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL("http://localhost:3100/");
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("SIT-009 header shows the user menu after login", async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(`Welcome back, ${USER.name}`)).toBeVisible();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: "evidence/raw/sit009_header.png" });
    const header = page.locator("header");
    await expect(header.getByRole("button", { name: "Kavin" })).toBeVisible({ timeout: 5000 });
    await expect(header.getByRole("link", { name: "Log In" })).toHaveCount(0);
  });
});
