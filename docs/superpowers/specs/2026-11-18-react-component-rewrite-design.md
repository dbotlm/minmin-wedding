# React component rewrite design

## Goal

Replace the legacy HTML, string-rendered JavaScript, and iframe shells with native Next.js App Router pages and React components, preserving the reconstructed Min Min screens and local demo behavior.

## Design

- Keep Next.js App Router, TypeScript, and the Node development/production commands already established.
- Build the marketing page from section components and the app from route pages, shared authentication/legal/workspace components, and typed data modules.
- Keep demo state and cookie choices in localStorage, with no server account creation or third-party tracking.
- Preserve the existing visual style and copy with reusable React sections, shared design tokens, and artwork in `public/assets`.
- Support clean paths such as `/app/tasks` and compatibility redirects from existing `#/tasks` links.
- Keep the README focused on setup, routes, and where to edit each component/data module.

## Acceptance criteria

- `/` is a React landing page composed from reusable sections.
- `/app`, `/app/signup`, `/app/forgot`, `/app/email-code`, `/app/terms`, and `/app/privacy` are React pages.
- `/app/dashboard`, `/app/tasks`, `/app/expenses`, `/app/guests`, `/app/gifts`, `/app/family`, and `/app/settings` are React workspace pages sharing one shell and typed local state.
- Forms, toggles, filters, dialogs, CSV export, cookie settings, and direct/hash navigation work without the old `app.js` or iframe.
- No legacy HTML page, injected HTML string, or iframe remains in the app.
- The documented dev server and production build work.
