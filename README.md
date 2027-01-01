# GitHub Finder

Search GitHub developers and see how they build: languages, topics and standout repositories.
It doubles as a portfolio through the **My work** page.

## Features

- Search as you type, with the query kept in the URL
- Profile dashboard with a language chart, topics and a filterable repository list
- **My work** page: featured live projects plus skills read from public GitHub data
- Command menu (`Ctrl`/`⌘` + `K`), light, dark and system themes, saved and recent profiles
- View transitions, scroll-driven animation and reduced-motion support
- Clear messages for GitHub rate limits, missing accounts and network failures

## Stack

React 19, TypeScript, React Router, Vite, Vitest and Testing Library. Styling is plain CSS.

## Run it

Needs Node 22.22 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit and component tests
npm run build    # type-check, then build into dist/
```

## Make the showcase yours

Edit [`src/config/profile.ts`](src/config/profile.ts) to set the GitHub username and featured projects.
Languages, topics and repositories are read from GitHub, so improving those improves the page:
add descriptions, topics and a website link to the repositories you want people to notice.

## Deploying

The build is a static site. `vercel.json` already sends every route to `index.html`.

## About the GitHub API

Requests are anonymous, so GitHub's public rate limits apply. The app does not use a client secret,
because anything shipped to a browser can be read by visitors.
