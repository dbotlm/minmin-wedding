# React component rewrite plan

- [x] Extract the captured text/data and move artwork into `public/assets`.
- [x] Build shared typed demo state, cookie consent, formatting, and UI components.
- [x] Implement each app auth, legal, and workspace screen as a route/component.
- [x] Rebuild the landing page from reusable React sections and restore its local interactions.
- [x] Replace iframe/hash shells with clean routes plus hash compatibility redirects.
- [x] Remove `public/legacy` and update README and migration docs.
- [x] Build the app and check the landing and representative app routes on the running dev server.

## Verification

- `npm run build` completed successfully with all 15 app routes emitted as Next.js pages.
- The running dev server returned HTTP 200 for the home, app, workspace, and artwork routes.
