<div align="center">

<img src="public/favicon.svg" alt="" width="72" height="72">

# GitHub Finder

**Find developers. See how they build.**

Search GitHub, explore anyone's languages, topics and standout repositories at a glance,
and showcase your own work on a page that reads its skills data straight from GitHub.

[![CI](https://github.com/PavanKusunuri/Github_Finder/actions/workflows/ci.yml/badge.svg)](https://github.com/PavanKusunuri/Github_Finder/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)

<img src="docs/screenshots/home.webp" alt="Home page in the dark theme, with a large headline and a search bar" width="100%">

</div>

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [Make the showcase yours](#make-the-showcase-yours)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Quality](#quality)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Features

**Explore**

- Search as you type, with the query kept in the URL so a search can be shared or revisited
- Profile dashboard: bio, company, location, website, follower and repository counts
- Language chart and topic cloud built from a developer's own (non-forked) repositories
- Repository list you can filter by name, description, language or topic, and sort by stars, recency or name
- Saved and recently viewed profiles, kept in your browser and synced across tabs

**Showcase**

- A **My work** page (`/showcase`) with featured live projects
- Languages, topics and repositories read from public GitHub data, so the page stays current

**Interface**

- Bento-grid layout with glass surfaces and large variable type
- Light, dark and system themes, applied before first paint
- View transitions, including an avatar that morphs from the result card into the profile
- Command menu on <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd>
- Layouts for desktop and mobile

**Resilience**

- Stale requests are aborted and responses are cached for five minutes
- Clear messages for rate limits (with the reset time), unknown accounts and network failures
- Featured projects still appear when GitHub is unavailable

## Screenshots

### Profile dashboard

<img src="docs/screenshots/profile.webp" alt="Profile dashboard in the light theme, showing identity, statistics, a language chart and topics" width="100%">

<sub>Shown with a fictional profile and sample data.</sub>

### My work

<img src="docs/screenshots/my-work.webp" alt="My work page in the dark theme, with featured live projects" width="100%">

## Getting started

### Requirements

- [Node.js](https://nodejs.org) 22.22 or newer (an `.nvmrc` is included for nvm users)
- npm

No API key, token or `.env` file is needed.

### Run locally

```bash
git clone https://github.com/PavanKusunuri/Github_Finder.git
cd Github_Finder
npm install
npm run dev
```

Then open <http://localhost:5173>.

### Scripts

| Command              | What it does                                   |
| -------------------- | ---------------------------------------------- |
| `npm run dev`        | Start the development server (`npm start` too) |
| `npm run build`      | Type-check, then build into `dist/`            |
| `npm run preview`    | Serve the production build locally             |
| `npm run typecheck`  | Check types without building                   |
| `npm test`           | Run the tests once                             |
| `npm run test:watch` | Re-run tests as files change                   |

### Keyboard shortcuts

| Keys                                              | Action                           |
| ------------------------------------------------- | -------------------------------- |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd>      | Open the command menu            |
| <kbd>↑</kbd> <kbd>↓</kbd>                         | Move between commands            |
| <kbd>Enter</kbd>                                  | Run a command, or search at once |
| <kbd>Esc</kbd>                                    | Close the command menu           |

## Make the showcase yours

Everything personal lives in [`src/config/profile.ts`](src/config/profile.ts):

```ts
export const owner = {
  login: 'your-github-username',
  name: 'Your Name',
}

export const featuredProjects: FeaturedProject[] = [
  {
    name: 'Project name',
    url: 'https://your-project.example',
    summary: 'One or two sentences about what it does.',
    tags: ['React', 'API'],
  },
]
```

The rest of the page comes from GitHub, so you improve it there:

- Add a **bio** to your profile
- Give your best repositories a **description**, **topics** and a **website** link
- Archive experiments you would rather not highlight

## How it works

```mermaid
flowchart LR
  UI["Pages and components"] --> R["useResource<br/>abort and retry"]
  R --> C["GitHub client<br/>cache and typed errors"]
  C --> API[("GitHub REST API")]
  R --> I["insights<br/>languages, topics, stars"]
  I --> UI
  UI <--> S[("localStorage<br/>saved, recent, theme")]
```

The app is a static single-page site with no backend of its own.

- **Data:** `src/lib/github.ts` is a typed client for the public REST API. It turns failed responses into
  a `GitHubError` with a kind (`rate-limit`, `not-found`, `network` or `http`) that the UI can explain.
- **Insights:** `src/lib/insights.ts` holds pure functions. Skill signals use each repository's primary
  language and skip forks, because the code in a fork is mostly someone else's. They cover up to the 100
  most recently pushed repositories.
- **State:** the search query lives in the URL. Saved profiles and the theme live in `localStorage`.

### Tech stack

| Area    | Choice                                                                                       |
| ------- | -------------------------------------------------------------------------------------------- |
| UI      | React 19, React Router                                                                       |
| Language| TypeScript in strict mode                                                                    |
| Build   | Vite                                                                                         |
| Styling | Plain CSS: cascade layers, `light-dark()`, `oklch`, container queries, view transitions     |
| Icons   | [Lucide](https://lucide.dev)                                                                 |
| Fonts   | Bricolage Grotesque, Inter and JetBrains Mono, self-hosted via [Fontsource](https://fontsource.org) |
| Testing | Vitest, Testing Library, jsdom                                                               |
| CI      | GitHub Actions                                                                               |

### GitHub API limits

Requests are anonymous on purpose: anything shipped to a browser can be read by visitors, so the app
holds no secret. GitHub allows
[60 anonymous requests per hour](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)
for each IP address, and limits search separately. Opening a profile uses two requests; cached responses
use none.

### Privacy

There are no analytics or tracking scripts. Searches go from your browser straight to GitHub, and saved
profiles never leave your device.

## Project structure

```text
src/
├── components/     Reusable UI: header, command menu, tiles, cards, charts
├── config/         Showcase owner and featured projects
├── hooks/          Data loading, debouncing, theme, saved profiles, page titles
├── lib/            GitHub client, insight calculations, formatting
├── pages/          Explore, Profile, My work, About, 404
├── styles/         Design tokens, base styles and component styles
├── test/           Unit and component tests with mocked GitHub responses
├── routes.tsx      Route table
└── main.tsx        Entry point
```

## Quality

**Tests** cover the insight calculations, link sanitising, client errors and caching, and the main user
flows: searching, opening a profile, saving it, using the command menu and handling a rate limit.
No test calls the real GitHub API.

**Continuous integration** runs the type check, tests and production build on every pull request and on
pushes to `master`.

**Accessibility**

- Keyboard-friendly, with a skip link and visible focus styles
- The language chart is a real table, so screen readers get the numbers
- Search results are announced as they change
- Animation and view transitions are switched off for people who prefer reduced motion
- Surfaces turn solid for people who prefer reduced transparency

**Safety:** links taken from profiles and repositories are only followed if they are `http` or `https`.

**Browsers:** built for current versions of Chrome, Edge, Firefox and Safari. View transitions and
scroll-driven animation are enhancements, so browsers without them simply skip the effect.

## Deployment

`npm run build` produces a static site in `dist/`.

**Vercel:** import the repository and keep the detected Vite settings. The included `vercel.json` sends
every route to `index.html`, so deep links such as `/user/octocat` work.

**Other static hosts:** serve `dist/` and fall back to `index.html` for unknown paths. The app expects to
live at the root of a domain.

## Troubleshooting

| Problem                                       | Fix                                                                  |
| --------------------------------------------- | -------------------------------------------------------------------- |
| "GitHub's limit for anonymous requests is used up" | Wait until the time shown, then choose **Try again**            |
| A deep link returns 404 after deploying       | Configure your host to fall back to `index.html`                     |
| Install or build fails on an old Node version | Upgrade to Node 22.22 or newer                                       |
| A language or topic is missing                | Check the repository is public, not a fork, and has that information |

## Contributing

Issues and pull requests are welcome. Before opening one, please run:

```bash
npm test && npm run build
```

## Author

**Pavan Kusunuri** · [GitHub](https://github.com/PavanKusunuri) ·
[ScaleLab](https://scalelab-chi.vercel.app) · [AlgoLab](https://algolab-mu.vercel.app)

## License

[MIT](LICENSE) © 2020-2027 Pavan Kusunuri

<sub>This project uses the public GitHub API and is not affiliated with GitHub.</sub>
