import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { chromium } from "@playwright/test";
import { sanitizeHtml, maskDynamicElements } from "./utils/domSerializer.js";
import { collectComputedStyles, DEFAULT_SELECTORS } from "./utils/styleExtractor.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "..");
const configPath = path.resolve(__dirname, "asana.config.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));

const {
  ASANA_EMAIL: email = "",
  ASANA_PASSWORD: password = "",
  ASANA_LOGIN_URL: loginUrl = "https://app.asana.com/-/login",
  ASANA_STORAGE_STATE: storageStateRelative = ""
} = process.env;

const storageStatePath = storageStateRelative ? path.resolve(rootDir, storageStateRelative) : "";
const shouldPersistStorageState = Boolean(storageStateRelative);
const hasExistingStorageState = shouldPersistStorageState && fs.existsSync(storageStatePath);

if (shouldPersistStorageState && !hasExistingStorageState) {
  console.warn(`[scrapeAsana] Storage state file not found at ${storageStatePath}. A new one will be saved after login.`);
}

if (!email || !password) {
  console.warn(
    "[scrapeAsana] Missing ASANA_EMAIL or ASANA_PASSWORD. Login will likely fail. Populate .env before running."
  );
}

const rawDir = path.resolve(rootDir, config.artifacts?.rawDir ?? "artifacts/raw");
const screenshotsDir = path.resolve(
  rootDir,
  config.artifacts?.screenshotsDir ?? "artifacts/screenshots/asana"
);

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

ensureDir(rawDir);
ensureDir(screenshotsDir);

async function dismissBanners(page) {
  const selectors = [
    "button:has-text('Accept')",
    "button:has-text('Accept all')",
    "button:has-text('I agree')",
    "[data-testid='cookies-banner-accept'] button",
    "button[data-testid='allow-all-cookies-button']"
  ];

  for (const selector of selectors) {
    const bannerButton = page.locator(selector).first();
    if (await bannerButton.count()) {
      await bannerButton.click().catch(() => {});
      await page.waitForTimeout(200);
      break;
    }
  }
}

async function verifySession(page) {
  try {
    await page.goto(`${config.baseUrl}/0/home/0`, { waitUntil: "domcontentloaded" });
    const currentUrl = page.url();
    return !currentUrl.includes("/-/login") && !currentUrl.includes("accounts.google.com");
  } catch (error) {
    console.warn(`[scrapeAsana] Unable to verify storage state session: ${error.message}`);
    return false;
  }
}

async function locatePasswordInput(page) {
  const passwordSelectors = [
    "input[name='password']",
    "input[type='password']",
    "input[data-testid='LoginFormPasswordInput']",
    "input#password",
    "input[name='userPassword']",
    "[data-testid='login-password'] input",
    "input[autocomplete='current-password']",
    "input[placeholder*='assword']",
    "input[aria-label*='assword']"
  ];

  for (const selector of passwordSelectors) {
    const candidate = page.locator(`${selector}:visible`).first();
    if ((await candidate.count()) > 0) {
      return candidate;
    }
  }

  return null;
}

async function login(page) {
  console.log("[scrapeAsana] Navigating to login.");
  await page.goto(loginUrl, { waitUntil: "domcontentloaded" });
  await dismissBanners(page);

  const emailInput = page.locator("input[name='email'], input[type='email']");
  await emailInput.waitFor({ state: "visible", timeout: 30_000 });
  await emailInput.fill(email);

  const continueButton = page
    .locator(
      "button:has-text('Continue'), button:has-text('Log in'), button[data-testid='LoginFormContinueButton'], button[type='submit'], div[role='button']:has-text('Continue')"
    )
    .first();

  if ((await continueButton.count()) > 0) {
    await continueButton.waitFor({ state: "visible", timeout: 15_000 }).catch(() => {});
    await continueButton.click().catch(() => {});
    await page.waitForLoadState("domcontentloaded", { timeout: 15_000 }).catch(() => {});
    await page.waitForTimeout(500);

    const passwordToggle = page
      .locator(
        "button:has-text('Log in with password'), a:has-text('Log in with password'), button:has-text('Use password'), a:has-text('Use password'), button:has-text('Log in with email and password')"
      )
      .first();
    if ((await passwordToggle.count()) > 0) {
      await passwordToggle.click().catch(() => {});
      await page.waitForTimeout(500);
    }
  }

  let passwordInput = await locatePasswordInput(page);

  if (!passwordInput) {
    console.log("[scrapeAsana] Password field not visible yet, current URL:", page.url());
    const fallbackToggle = page
      .locator(
        "button:has-text('Continue with email'), button:has-text('Continue with password'), a:has-text('Continue with email'), a:has-text('Use a password')"
      )
      .first();
    if ((await fallbackToggle.count()) > 0) {
      await fallbackToggle.click().catch(() => {});
      await page.waitForTimeout(500);
      passwordInput = await locatePasswordInput(page);
    }
  }

  if (!passwordInput) {
    const debugPath = path.resolve(screenshotsDir, `login-debug-${Date.now()}.html`);
    await fs.promises.writeFile(debugPath, await page.content(), "utf-8");
    throw new Error(`Password input not found after attempting toggles. See ${debugPath}`);
  }

  await passwordInput.waitFor({ state: "visible", timeout: 30_000 });
  await passwordInput.fill(password);

  const submitButton = page
    .locator(
      "button:has-text('Log in'), button[data-testid='LoginFormSubmitButton'], button:has-text('Continue'), button[type='submit']"
    )
    .first();
  await submitButton.waitFor({ state: "visible", timeout: 30_000 });
  await submitButton.click();

  await page.waitForLoadState("networkidle", { timeout: 60_000 });
  console.log("[scrapeAsana] Login attempt complete. Proceeding to page capture.");
}

async function capturePage(page, pageConfig) {
  console.log(`[scrapeAsana] Capturing ${pageConfig.name} -> ${pageConfig.url}`);
  await page.goto(pageConfig.url, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);

  await maskDynamicElements(page, [
    "img",
    "[data-testid*='avatar']",
    "[class*='Avatar']",
    "video",
    "canvas",
    "[data-testid='asana-profile-photo']"
  ]);

  const html = await page.evaluate(() => document.body.innerHTML);
  const sanitized = sanitizeHtml(html);

  const computedStyles = await collectComputedStyles(page, DEFAULT_SELECTORS);

  const rawPath = path.resolve(rawDir, `${pageConfig.name}.json`);
  const screenshotPath = path.resolve(screenshotsDir, `${pageConfig.name}.png`);

  fs.writeFileSync(
    rawPath,
    JSON.stringify(
      {
        name: pageConfig.name,
        url: pageConfig.url,
        capturedAt: new Date().toISOString(),
        html: sanitized,
        computedStyles
      },
      null,
      2
    ),
    "utf-8"
  );

  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`[scrapeAsana] Saved data for ${pageConfig.name}.`);
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const contextOptions = {};

  if (hasExistingStorageState) {
    contextOptions.storageState = storageStatePath;
    console.log(`[scrapeAsana] Loaded storage state from ${storageStatePath}`);
  }

  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();

  try {
    let authenticated = false;

    if (hasExistingStorageState) {
      console.log("[scrapeAsana] Verifying stored session.");
      authenticated = await verifySession(page);
      if (!authenticated) {
        console.warn("[scrapeAsana] Stored session appears invalid. Proceeding with interactive login.");
      }
    }

    if (!authenticated) {
      await login(page);
      authenticated = true;

      if (shouldPersistStorageState) {
        if (storageStatePath) {
          ensureDir(path.dirname(storageStatePath));
          await context.storageState({ path: storageStatePath });
          console.log(`[scrapeAsana] Saved storage state to ${storageStatePath}`);
        }
      }
    }

    for (const target of config.pages) {
      try {
        await capturePage(page, target);
      } catch (error) {
        console.error(`[scrapeAsana] Failed to capture ${target.name}:`, error.message);
      }
    }
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error("[scrapeAsana] Unhandled error:", error);
  process.exitCode = 1;
});

