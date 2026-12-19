import { expect, test } from "@playwright/test";

test("home renders hero and nav", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your Tech Journey Starts Here." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore Learning" })).toBeVisible();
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
