# AGENTS.md

## Project overview

**Style Studio (阿秋摄影 / BukuriStudio)** is a WeChat Mini Program (微信小程序) for a photography studio. It lets customers browse photography styles, pick outfits, and book sessions. It also includes an admin panel for managing content and bookings.

- **Frontend**: WeChat WXML/WXSS/JS (in `pages/`)
- **Backend**: 12 serverless Cloud Functions (in `cloudfunctions/`), each using `wx-server-sdk`
- **Database**: WeChat Cloud Database (NoSQL)

## Cursor Cloud specific instructions

### Lint

```bash
npm run lint
```

Runs ESLint on all `.js` files in `pages/`, `cloudfunctions/`, and `app.js`. Configured via `.eslintrc.json` with WeChat Mini Program globals (`wx`, `App`, `Page`, etc.) whitelisted.

### Test

```bash
npm test
```

Runs `test/run.js` which mocks `wx-server-sdk` and validates all 12 cloud functions can load and execute with sample data. The mock intercepts `require('wx-server-sdk')` at the module level.

### Install cloud function dependencies

```bash
npm run install:cloudfunctions
```

Runs `npm install` inside each `cloudfunctions/*/` directory. Required after cloning or when cloud function deps change.

### Important caveats

- **This is a WeChat Mini Program**, not a standard web app. The full application can only be run and previewed using the [WeChat Developer Tools](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) (macOS/Windows only). It cannot be run directly on a Linux VM.
- Cloud functions each have their own `package.json` with `wx-server-sdk` as a dependency. Each needs `npm install` run individually (the `install:cloudfunctions` script handles this).
- The root `package.json` is for dev tooling (ESLint, test runner) only — it is not used by the Mini Program runtime.
- No build step is needed for the frontend; WeChat Developer Tools handle transpilation and bundling.
- The WeChat Cloud environment ID is `cloudbase-5ga3daig9d2e8a2c` (configured in `app.js`).
- AppID: `wxc5fc8d56dcb56be6`.
