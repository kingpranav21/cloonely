import { test, expect } from "@playwright/test";

test.describe("Asana clone computed styles", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("sidebar width and background", async ({ page }) => {
    const sidebarMetrics = await page.$eval('[data-testid="asana-sidebar"]', (el) => {
      const styles = window.getComputedStyle(el);
      return {
        width: parseFloat(styles.width),
        backgroundColor: styles.backgroundColor
      };
    });

    expect(sidebarMetrics.width).toBeGreaterThan(240);
    expect(sidebarMetrics.width).toBeLessThan(280);
    expect(sidebarMetrics.backgroundColor).toBe("rgb(29, 30, 36)");
  });

  test("topbar height and button colors", async ({ page }) => {
    const topbarMetrics = await page.$eval('[data-testid="asana-topbar"]', (el) => {
      const styles = window.getComputedStyle(el);
      return {
        height: parseFloat(styles.height),
        borderColor: styles.borderBottomColor
      };
    });

    expect(topbarMetrics.height).toBeGreaterThan(60);
    expect(topbarMetrics.height).toBeLessThan(70);
    expect(topbarMetrics.borderColor).toBe("rgb(226, 232, 240)");

    const ctaColor = await page.$eval("[data-testid='primary-cta']", (el) => {
      const styles = window.getComputedStyle(el);
      return {
        backgroundColor: styles.backgroundColor,
        borderRadius: styles.borderRadius,
        padding: styles.padding
      };
    });

    expect(ctaColor.backgroundColor).toBe("rgb(58, 37, 142)");
    expect(ctaColor.borderRadius).toBe("9999px");
    expect(ctaColor.padding).toBe("8px 16px");
  });

  test("task rows have consistent spacing", async ({ page }) => {
    const taskHeights = await page.$$eval('[data-testid="asana-task-row"]', (rows) =>
      rows.map((row) => parseFloat(window.getComputedStyle(row).paddingTop))
    );

    expect(taskHeights.length).toBeGreaterThan(0);
    taskHeights.forEach((padding) => {
      expect(padding).toBeGreaterThanOrEqual(12);
      expect(padding).toBeLessThanOrEqual(16);
    });
  });
});

