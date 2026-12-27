# Verification record

Verified locally on Windows with Node.js 22.23.5 and a real MongoDB process managed by mongodb-memory-server.

The production-mode static frontend, API, and MongoDB also passed a create-application smoke test in Chromium with no page errors. Restarting demo mode retained the existing records without reseeding.

| Check                                             | Result                                           |
| ------------------------------------------------- | ------------------------------------------------ |
| API/database integration tests                    | 12 passing                                       |
| Chromium workflow tests                           | 3 passing                                        |
| Production React build                            | Successful                                       |
| Dependency audit                                  | No reported vulnerabilities at verification time |
| Desktop, editor, and populated mobile screenshots | Captured; no browser JavaScript errors           |
| Populated mobile page overflow                    | No document-level horizontal overflow at 390px   |

Tests exercise persistent CRUD, bad input, missing records, date and URL validation, rejected update operators, request size limits, malformed JSON, origin checks, search/filter workflows, reload persistence, keyboard focus, delete confirmation, and retry after an API error.

Browser testing revealed and led to fixes for the explicit IPv4 development host, editor focus after opening the native dialog, accessible names on populated form controls, and an absolutely positioned screen-reader label escaping the mobile table's scroll container. Browser tests reset their own isolated database between cases.

## Reproduce

```sh
npm ci
npm run check
npx playwright install chromium
npm run test:e2e
npm audit
```

For fresh screenshots, start `npm run demo` with its sample data and run `node scripts/screenshots.mjs` in another terminal. It reads the demo, opens and dismisses an editor without saving, and writes the three images under `docs/screenshots/`.

API tests and browser tests use temporary databases. Browser tests require ports 4000 and 5173 to be free. Screenshots are illustrative; automated tests do not depend on the example company records.
