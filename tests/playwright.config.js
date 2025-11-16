import { defineConfig, devices } from "@playwright/test";
import path from "path";

const webDir = path.resolve(process.cwd(), "web");

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.1
    }
  },
  projects: [
    {
      name: "chrome",
      use: {
        ...devices["Desktop Chrome"],
        baseURL: "http://localhost:5173"
      }
    }
  ],
  webServer: {
    command: `cd "${webDir}" && npm run dev -- --host`,
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
    stdout: "pipe",
    stderr: "pipe"
  }
});

