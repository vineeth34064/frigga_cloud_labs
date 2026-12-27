# Code0 development activities

## Current status

The `frigga.code0` VS Code extension was installed for this project. The initial application was implemented with Codex assistance. **Code0 activities below are pending; they have not been represented as completed.**

The assessment requires 3–5 real development activities using Code0, including how it helped, what was independently verified, and the outcome. Complete the four tasks below in Code0 and record the actual responses and resulting changes. A suggested prompt is not evidence of tool usage.

## Getting started

Open the repository in VS Code. Use **CodeZero: Sign In** from the Command Palette, complete account setup, and open **CodeZero: Chat**. Configure a supported provider if prompted. Add this repository to Code0 if its workspace setup requires it.

Do not paste secrets or MongoDB credentials into the conversation. Retain a screenshot or exported excerpt of each relevant exchange, with sensitive account information removed.

## 1. Trace and review the application architecture — PENDING

**Prompt:** “Trace creation of an application from the React form through Express and Zod to MongoDB in this repository. Identify the source of truth, validation boundary, and one maintainability improvement. Do not edit files yet.”

- How Code0 helped: pending actual response.
- Independent verification: inspect `client/src/App.jsx`, `client/src/components/ApplicationEditor.jsx`, `server/src/app.js`, `server/src/validation.js`, and `server/src/models/Application.js`; trace one create request in browser DevTools.
- Final outcome / changed files: pending.
- Evidence: pending.

## 2. Review validation and database writes — PENDING

**Prompt:** “Review server/src/validation.js and the POST/PUT routes for invalid dates, unsafe URLs, unexpected fields, and accidental MongoDB operator updates. Propose concrete improvements and explain their effects.”

- How Code0 helped: pending actual response.
- Independent verification: run `npm test`; check malformed dates, whitespace-only company names, invalid statuses, and unsafe URLs return 400 without writing data.
- Final outcome / changed files: pending.
- Evidence: pending.

## 3. Review React usability and accessibility — PENDING

**Prompt:** “Review the application editor and data-loading flow in client/src/App.jsx and client/src/components/ApplicationEditor.jsx. Check loading/error states, save failures, keyboard focus, modal dismissal, and deletion confirmation. Suggest a small justified improvement.”

- How Code0 helped: pending actual response.
- Independent verification: use the editor with keyboard only, simulate a failed API request, inspect the mobile layout, and run `npm run test:e2e`.
- Final outcome / changed files: pending.
- Evidence: pending.

## 4. Improve test coverage and explain a bug — PENDING

**Prompt:** “Review server/test/app.test.js and tests/workflows.spec.js against the implementation. Find an important missing edge case, explain the failure it could catch, and suggest a meaningful test. Do not merely mirror the implementation.”

- How Code0 helped: pending actual response.
- Independent verification: review the proposed test, reproduce its relevant behavior, and rerun the applicable suite after any changes.
- Final outcome / changed files: pending.
- Evidence: pending.

## Reflection to complete after use

Explain what you accepted or rejected from Code0 and why. Record at least one limitation of its response. Be ready to explain the code independently; do not describe a test as passing until you have run it.
