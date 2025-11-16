# Clooney – Asana Clone (Part A)

## 1. Overview
- **Agent** — Playwright script logs into Asana, captures page HTML/styles/screenshots, and caches login state for repeat runs.
- **Generator** — Google Generative AI (Gemini) converts captured DOM into Tailwind-based React components.
- **Frontend** — Vite + React + Tailwind application that renders Home, Projects, and My Tasks views styled to match Asana’s UI.
- **Quality** — Playwright visual and CSS tests verify layout fidelity against captured artifacts.

## 2. Repository Layout
- `agent/` — scraping and generation scripts plus utilities.
- `web/` — Vite React app, Tailwind config, and generated pages/components.
- `tests/` — Playwright configuration and regression specs.
- `artifacts/` — screenshots, raw HTML/style JSON, storage state, and LLM debug dumps.
- `PROGRESS.md` — implementation notes (optional reference).

## 3. Requirements
- Node.js 18+ (Playwright and Vite rely on modern Node features).
- npm (ships with Node).
- Asana account with project access (for scraping).
- Google Gemini API key with access to `models/gemma-3-12b-it` (or equivalent).

## 4. Installation
```bash
cd /Users/pranavahuja/Documents/Cloneely/clooney-asana-clone
npm install          # root tools: Playwright CLI, dotenv, Gemini client
cd web
npm install          # React app dependencies
```

Install Playwright browsers once:
```bash
cd /Users/pranavahuja/Documents/Cloneely/clooney-asana-clone
npx playwright install
```

## 5. Environment Variables
Copy `.env.example` to `.env` and fill in the three values you provide:
```
ASANA_EMAIL=your-email@example.com
ASANA_PASSWORD=your-password
GOOGLE_API_KEY=your-google-api-key
```
Additional keys in `.env`:
- `GOOGLE_MODEL` — defaults to `models/gemma-3-12b-it`. Adjust if you prefer another supported model (run `npm run agent:list-models` to view available models for your key).
- `ASANA_STORAGE_STATE` — relative path to the persisted Playwright login state (`artifacts/storage/asana-state.json`).

> **Sensitive data**: `.gitignore` excludes `.env`, storage JSON, and captured artifacts so personal credentials and data are not committed.

## 6. Capturing a Storage State (one-time)
If Asana uses SSO, capture an authenticated state before the first scrape:
```bash
npx playwright codegen https://app.asana.com \
  --save-storage=artifacts/storage/asana-state.json
```
Log in through the browser window, wait for the workspace page to load, then close it. The scraper will reuse this state on subsequent runs.

## 7. Agent Workflow
From the repository root:
```bash
npm run agent:scrape      # Playwright login + capture HTML/styles/screenshots
npm run agent:generate    # Gemini turns captured DOM into Tailwind React components
npm run agent:run         # Executes scrape followed by generate
npm run agent:list-models # Lists Gemini models accessible with your API key
```
Artifacts saved to `artifacts/raw/` (JSON) and `artifacts/screenshots/` (PNG). Debug traces from Gemini prompt runs land in `artifacts/llm/` when `GEMINI_DEBUG=1`.

## 8. Running the Frontend
```bash
cd /Users/pranavahuja/Documents/Cloneely/clooney-asana-clone/web
npm run dev
```
Visit <http://localhost:5173>. Sidebar navigation switches between the generated Home, Projects, and My Tasks screens. The Projects view mirrors Asana’s dark list layout (sections, avatars, priority/status chips). Home and My Tasks use the shared components and Tailwind styles for high fidelity.

## 9. Testing
```bash
cd /Users/pranavahuja/Documents/Cloneely/clooney-asana-clone
npx playwright test              # run all tests
npx playwright test --update-snapshots   # refresh baselines after regenerating UI
```
- `tests/asana-visual.spec.js` — screenshot comparisons against stored baselines.
- `tests/asana-styles.spec.js` — computed-style assertions (sidebar width, buttons, etc.).

## 10. Tips & Troubleshooting
- If scraping fails due to login redirects, re-run the storage capture and confirm `.env` values.
- Gemini free-tier quotas are strict. If you see `429 Too Many Requests`, wait the suggested retry window or switch to a smaller model (`models/gemini-2.5-flash`, etc.).
- Regenerated pages overwrite `web/src/pages/*.jsx`. Commit/export copies as needed before rerunning the agent.
- To keep artifacts tidy, periodically clean the `artifacts/screenshots/` and `artifacts/llm/` directories (they’re ignored by Git).

## 11. Key npm Scripts Summary
| Script | Description |
|--------|-------------|
| `npm run agent:scrape` | Login with Playwright, capture HTML/styles/screenshots |
| `npm run agent:generate` | Convert captures to Tailwind React using Gemini |
| `npm run agent:run` | Convenience wrapper for scrape + generate |
| `npm run agent:list-models` | Prints Gemini models available to your API key |
| `npm run test` | Executes all Playwright regression tests |
| `npm run web:dev` | Launches Vite dev server (`web/`) |
| `npm run web:build` | Builds production bundle |
| `npm run web:preview` | Serves the production build locally |

With these steps the repository reproduces Asana’s Home, Projects, and My Tasks pages and provides an agentic pipeline to refresh the UI automatically.
