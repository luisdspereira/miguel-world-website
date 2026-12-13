# Miguel World

The launch page uses React Router with runtime SSR disabled. The build
pre-renders the homepage and checks whether the Android APK is available.
The browser runs the countdown using the launch instant in `app/launch.ts`.

## Development

Use Node 22.22.0 or newer. Run `npm ci`, then `npm run dev` and open
[localhost:5173](http://localhost:5173).

Run `npm run typecheck` and `node --test tests/launch.test.mjs` to check the app.

## Static deployment

Run `npm ci` and `npm run build`. Publish the entire `build/client` directory,
including `index.html` and `_.data`. No start command is needed on the host.
Use `npm start` to preview the built site locally.

To enable the Android download, include `public/downloads/MiguelWorld.apk`
before building and redeploy. Anyone with the file URL can download it once
published. Set the web game URL in `app/launch.ts`.

## Docker

The optional Docker image serves the static build with Nginx.

```sh
docker build -t miguel-world .
docker run --rm -p 3000:80 miguel-world
```
