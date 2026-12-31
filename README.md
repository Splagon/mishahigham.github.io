# Misha Higham's Website

This repository contains the source for [mishahigham.co.uk](https://www.mishahigham.co.uk). The app is in `pwa-misha`.

## Run the site locally

You need Node.js and npm. Open a terminal at the repository root and run:

```sh
cd pwa-misha
npm ci
npm run dev
```

Open the local address printed by Vite. It is usually `http://localhost:5173`.

## Build and preview

```sh
npm run build
npm run preview
```

The production build is written to `pwa-misha/dist`. The PWA service worker caches the app shell and local site assets after the production build has loaded once.
