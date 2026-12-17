# Miguel World

The launch page uses React Router with runtime SSR disabled. The build
pre-renders the homepage and checks for the staged Godot web export and Android APK.
The browser runs the countdown using the launch instant in `app/launch.ts`.

## Development

Use Node 22.22.0 or newer. Run `npm ci`, then `npm run dev` and open
[localhost:5173](http://localhost:5173).

Run `npm run typecheck` and `node --test tests/launch.test.mjs` to check the app.

## Web game

The Godot export is excluded from Git. On a fresh checkout, extract the
release into an empty `public/play/` directory before development or a build.
If the game project is next to this repository, run

```sh
unzip ../dino-game/build/host/MiguelWorld-1.0.3-web.zip -d public/play
```

Keep all nine files together, including `public/play/index.html`. Visit
`/play/` directly to test the game. A build without the required game files
displays “Versão web em breve” instead.

Open `/?preview=1` to see the launch screen early. The flag is public and
only affects the current URL. It leaves Android availability unchanged.
Return to `/` to see the normal countdown before launch.

## Static deployment

Run `npm ci` and `npm run build`. Publish the entire `build/client` directory,
including `index.html`, `_.data` and `play/`. No start command is needed on the host.
Use `npm start` to preview the built site locally.

Serve the site over HTTPS with `/play/` resolving to `play/index.html` and
`.wasm` served as `application/wasm`. Publishing the directory makes the
game accessible directly even during the countdown.

### Android

Version 1.0.3 enables the Android link when the matching APK is present.
To stage it before building, run these commands with Android SDK Build Tools
on your PATH.

```sh
apk=../dino-game/build/host/android/MiguelWorld-1.0.3.apk
apksigner verify --verbose "$apk" && mkdir -p public/downloads && cp "$apk" public/downloads/
```

The APK and web export are excluded from Git. Both files and the preview
are publicly accessible as soon as the static site is published. For future
releases, update `launch.apk` in `app/launch.ts` and remove obsolete downloads
from the deployment directory.
