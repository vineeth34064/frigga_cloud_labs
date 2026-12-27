# Two-minute demonstration

1. Run `npm run demo` and open http://127.0.0.1:5173. Explain that all sample applications are fictional.
2. Show dashboard totals and how stage counts match the rows.
3. Add an opportunity with a company, role, status, notes, and follow-up date.
4. Search for the company and open its details. Move it from Applied to Interview.
5. Reload the page to demonstrate MongoDB persistence.
6. Open Follow-ups and show the date and overdue indicator.
7. Delete the test opportunity, demonstrating the explicit confirmation.
8. Resize to a phone-sized viewport and show the responsive navigation and form.

# Explain the implementation

- **Why MERN?** React manages interactive views, Express exposes HTTP endpoints, Node runs the server, and MongoDB stores application documents. Mongoose supplies schema validation and database access.
- **What happens when Save is clicked?** Native form checks run, then React sends JSON. Express parses a size-limited body, Zod validates and normalizes it, Mongoose persists it, and the response updates React state. A failed save keeps the editor open.
- **Why validate twice?** Client validation improves feedback; server validation protects the database regardless of who sends the request.
- **How do dates work?** Application and follow-up dates represent calendar days and are stored as strings. Created/updated timestamps are actual instants. This avoids UTC shifting a follow-up to another date.
- **How is a broken database handled?** Startup fails with a clear message if MongoDB cannot connect; unexpected request errors return generic JSON. The UI offers a retry after load failures.
- **How are tests isolated?** Each API suite and browser server uses its own temporary MongoDB process. Tests do not read production credentials or mutate demo data.
- **Why no login?** Scope is a local single-user productivity tool. Authentication and ownership checks are required before hosting personal records publicly.
- **What would you improve next?** Authentication, server-side pagination, optimistic concurrency, and scheduled reminders, in that order for a shared deployment.

# Before submitting

- Complete 3–5 actual Code0 tasks and document verified outcomes in `CODE0_USAGE.md`.
- Run `npm run check` and `npm run test:e2e`.
- Review tracked files for secrets and personal information.
- Create a public GitHub repository and push the project including the lockfile and screenshots.
- Verify the public README and setup instructions from a clean checkout.
- Share the repository URL and optionally a short screen recording with the recruiter.

The email specifies 72 hours from receipt. For a December 24, 10:35 AM receipt, that is December 27, 10:35 AM in the email's displayed timezone.
