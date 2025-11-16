/**
 * Extracts computed styles for elements matched by the provided selectors.
 * @param {import('@playwright/test').Page} page
 * @param {Record<string, string>} selectorMap
 * @param {string[]} properties
 * @returns {Promise<Record<string, Array<Record<string, any>>>>}
 */
export async function collectComputedStyles(
  page,
  selectorMap,
  properties = ["color", "backgroundColor", "fontSize", "fontWeight", "borderRadius", "padding", "margin"]
) {
  return page.evaluate(
    ({ map, props }) => {
      const result = {};

      Object.entries(map).forEach(([key, selector]) => {
        const nodes = Array.from(document.querySelectorAll(selector));
        result[key] = nodes.map((node) => {
          const styles = window.getComputedStyle(node);
          const entry = {
            tag: node.tagName.toLowerCase(),
            text: (node.textContent || "").trim().slice(0, 120),
            styles: {}
          };

          props.forEach((prop) => {
            entry.styles[prop] = styles.getPropertyValue(prop);
          });

          return entry;
        });
      });

      return result;
    },
    { map: selectorMap, props: properties }
  );
}

/**
 * Default selectors that we attempt to inspect. These can be tweaked as needed.
 */
export const DEFAULT_SELECTORS = {
  buttons: "button, [role='button']",
  sidebar: "[data-testid='asana-sidebar'], [class*='Sidebar'], nav",
  topbar: "[data-testid='asana-topbar'], header, [class*='Topbar']",
  taskList: "[data-testid='asana-task-row'], [class*='TaskRow'], .TaskList-row"
};

