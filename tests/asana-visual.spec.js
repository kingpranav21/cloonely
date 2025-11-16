import { test, expect } from "@playwright/test";

const routes = [
  { name: "home", path: "/" },
  { name: "projects", path: "/projects" },
  { name: "tasks", path: "/tasks" }
];

test.describe("Asana clone visual fidelity", () => {
  for (const route of routes) {
    test(`matches baseline for ${route.name}`, async ({ page }) => {
      await page.goto(route.path);
      await page.waitForTimeout(1000);

      await expect(page).toHaveScreenshot(`${route.name}-clone.png`, {
        fullPage: true,
        maxDiffPixelRatio: 0.1
      });
    });
  }
});

