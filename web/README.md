# BorderPilot Web

React and Vite frontend for BorderPilot. It talks to the Sub0 backend and is deployed as a static site on LingoQL.

## Folder map

```
web/
  src/
    api/          one file per group of backend calls
    components/   small reusable pieces (toast, buttons, workflow, checklist)
    pages/        one file per screen
    state/        login token storage
    config.js     backend url and route defaults
    App.jsx       routes
    main.jsx      entry point
```

## Run locally

```
cd web
cp .env.example .env
npm install
npm run dev
```

Set `VITE_API_BASE` in `.env` to the base URL of your Sub0 backend.

## Build

```
npm run build
```

The static site is produced in `dist`.

## Deploy on LingoQL

1. Push this repository to GitHub.
2. Create a web app on LingoQL pointing at the `web` folder.
3. Add the environment variable `VITE_API_BASE` with your Sub0 backend URL.
4. LingoQL detects Vite, builds the site and serves it.

## Screens

- Sign up and sign in
- New shipment: describe a product, get the HS code, the border workflow, the document checklist and a draft certificate
- My shipments: saved shipments
- Shipment documents: tick documents off as they are collected

## How the backend is called

Every backend call goes through `src/api/client.js`. It attaches the login token, logs each call, and turns failures into clear messages that the pages show as popups.

If the Sub0 response envelope differs from the defaults, adjust the `readRows`, `readObject` and `readGeminiText` helpers in that one file.
