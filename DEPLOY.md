# Deploy SKY to Netlify

SKY is a static site. Netlify hosts the files. Your members, ex-members and notes stay in the browser where you use the app, and are never sent to Netlify.

The build settings are already in `netlify.toml`:

- Build command: `npm install --include=dev --no-audit --no-fund && npm run build`
- Publish folder: `dist`
- Node version: 22

## Option 1: Connect GitHub (recommended)

Every push to GitHub redeploys the site automatically.

1. Create a new GitHub repository and upload this project. `.gitignore` keeps `node_modules` and `dist` out of it.
2. In Netlify, choose **Add new site → Import an existing project** and pick the repository.
3. Check that the settings match the list above, then click **Deploy**.

## Option 2: Drag and drop (no Git)

1. In the project folder, run `npm install` and then `npm run build`.
2. Open https://app.netlify.com/drop and drag the `dist` folder onto the page.
3. When Netlify asks, sign in or create a free account so the site is kept in your account.

## Option 3: Netlify CLI

1. Run `npx netlify-cli login`.
2. Run `npx netlify-cli deploy --prod`.

The first deploy asks whether to create a new site or link an existing one. The CLI builds the project before it uploads.

## Before you switch devices

Data is saved in the browser only. Open **Settings → Export backup**, then on the other device open **Settings → Import backup** and choose that file.
