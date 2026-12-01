# Min Min

Min Min is a Vietnamese wedding planning site and local demo app built with Next.js App Router, React, and TypeScript.

## Run locally

```sh
npm install
npm run dev
```

Open <http://localhost:8000/>. The dev server binds to `127.0.0.1:8000`.

For a production build:

```sh
npm run build
npm start
```

## Source map

- `app/page.tsx` — home route and page metadata.
- `components/landing/landing-page.tsx` — landing page sections and first-touch source handling.
- `app/app/` — sign-in, sign-up, recovery, legal, and workspace routes.
- `components/app/screens/` — dashboard, tasks, expenses, guests, gifts, family, and settings screens.
- `components/app/demo-provider.tsx` — typed demo state, local storage, dialogs, and notifications.
- `components/app/app-shell.tsx` — shared workspace navigation.
- `components/app/legal-screen.tsx` and `lib/legal-content.json` — legal page renderer and text.
- `lib/demo-seed.ts` — sample wedding data.
- `app/landing.css`, `app/workspace.css`, and `app/components.css` — page styling.
- `public/assets/` — images, textures, and SVG artwork.

## Routes

- `/` — marketing site.
- `/app` — sign in.
- `/app/signup`, `/app/forgot`, `/app/email-code` — account and recovery screens.
- `/app/terms`, `/app/privacy` — legal pages.
- `/app/dashboard`, `/app/tasks`, `/app/expenses`, `/app/guests`, `/app/gifts`, `/app/family`, `/app/settings` — local demo workspace.

The former hash links (for example `/app/#/tasks`) redirect to the matching Next.js route.

Authentication forms are local demonstrations and do not create accounts or send email. Wedding data and cookie preferences stay in this browser's local storage. The app does not load Meta Pixel or send consent data to a third party. The authenticated production workspace was not accessible during reconstruction, so its screens and sample data are a local approximation.
