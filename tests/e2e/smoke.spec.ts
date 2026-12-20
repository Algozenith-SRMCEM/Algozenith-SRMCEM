import { expect, test } from "@playwright/test";

test("home renders hero and nav", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your Tech Journey Starts Here." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore Events" })).toBeVisible();
});

test("roadmap stages are interactive", async ({ page }) => {
  await page.goto("/learning/roadmap");
  await page.getByRole("button", { name: /Git, GitHub and VS Code/ }).click();
  await expect(page.getByRole("heading", { name: "Git, GitHub and VS Code" }).last()).toBeVisible();
});

test("admin and dashboard require login", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login(\?|$)/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login(\?|$)/);
});

test("join form validates", async ({ page }) => {
  await page.goto("/join");
  await page.getByRole("button", { name: "Submit application" }).click();
  await expect(page.getByText("Enter your full name")).toBeVisible();
});

test("roadmap links to the public resource library", async ({ page }) => {
  await page.goto("/learning/roadmap");
  await page.getByRole("link", { name: "Browse resources", exact: true }).click();
  await expect(page).toHaveURL(/\/resources$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("legacy registration leads to Google sign-in without password inputs", async ({ page }) => {
  await page.goto("/register");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeDisabled();
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
  await page.goto("/auth/callback");
  await expect(page).toHaveURL(/login\?error=link/);
});

test("phone layout keeps invitations private and tracks on Resources", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("tablist")).toHaveCount(0);
  await expect(page.getByText("No projects showcased yet")).toHaveCount(0);
  for (const src of ["/algozenith-logo.webp", "/srmcem.jpeg"]) {
    const logo = page.locator(`footer img[src="${src}"]`);
    await logo.scrollIntoViewIfNeeded();
    await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
  await page.getByRole("link", { name: "Join Community", exact: true }).click();
  await expect(page).toHaveURL(/login\?next=(%2F|\/)community/);
  await expect(page.locator('a[href*="chat.whatsapp.com"]')).toHaveCount(0);
  await page.goto("/resources");
  await page.getByRole("tab").first().press("ArrowRight");
  await expect(page.getByRole("tabpanel")).toContainText("Full-Stack Development");
  await page.getByRole("tab").last().click();
  await expect(page.getByRole("tabpanel")).toContainText("First-Year Roadmap");
  for (const path of ["/resources", "/", "/team", "/about", "/join"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(360);
  }
});

test("student records and settings require login on direct mobile visits", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  for (const section of ["registrations", "passes", "attendance", "certificates", "notifications", "profile", "settings"]) {
    await page.goto("/dashboard/" + section);
    await expect(page).toHaveURL(/\/login(\?|$)/);
    await expect(page.getByRole("navigation", { name: "Student dashboard" })).toHaveCount(0);
  }
});
