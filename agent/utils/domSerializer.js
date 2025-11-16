/**
 * Injects a small CSS snippet into the page to mask volatile elements
 * before taking a screenshot.
 * @param {import('@playwright/test').Page} page
 * @param {string[]} selectors
 */
export async function maskDynamicElements(page, selectors = []) {
  if (!selectors.length) return;

  const css = selectors
    .map((selector) => `${selector} { visibility: hidden !important; }`)
    .join("\n");

  await page.addStyleTag({ content: css });
}

/**
 * Very lightweight HTML cleanup to remove volatile tags.
 * Avoids extra dependencies by using simple regex replacements.
 * @param {string} html
 * @returns {string}
 */
export function sanitizeHtml(html = "") {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<link[^>]*?>/gi, "")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, "")
    .trim();
}

