# Miguel World launch countdown

Replace the starter screen at `/` with a single scene from the first jungle level. Miguel waits on a grassy platform beneath the countdown. At launch, he jumps for a banana as the timer gives way to two buttons for Android and web.

## What visitors see

Use European Portuguese to match the game. The proposed layout reads from top to bottom.

```text
             MIGUEL WORLD
          A aventura começa em

       005     08     15     09
       dias   horas   min    seg

     18 de dezembro de 2026 às 00:00
             Android e Web

              Miguel   🍌
   ━━━━━━━━━ grassy ground ━━━━━━━━━
```

The numbers are illustrative. Use the actual banana sprite. Place the title in the open sky, the digits and labels on one dark HUD panel, and the date just below. Keep the timer dominant. On narrow displays, reduce the gaps first, then wrap to two columns if needed. Anchor the ground to the bottom and let short screens scroll without clipping.

## 1. Prepare the artwork and palette

Copy only the following artwork from `../dino-game/assets/` into `public/game/`. Keep the site independently deployable. Record sources and credits from `../dino-game/CREDITS.txt` alongside the copies.

| Source | Treatment |
| --- | --- |
| `backgrounds/clouds.png`, `canopy_far.png`, `canopy_near.png` in the same folder | Repeat horizontally in that order, following `scenes/levels/jungle_background.tscn`. Keep the dense canopy below the text. |
| `tiles/jungle_terrain.png` | Extract a seamless 32 px grass tile using `tiles/tiles_manifest.json`. |
| `dinopixel/CHARACTER/DINO32/Dino32-IDLE.png` and `Dino32-JUMP.png` | Show the three 32×32 idle frames at 5 fps, matching `scenes/player/player_frames.tres`. Use a jump frame for the launch transition. |
| `items/banana.png` and `icon/icon.png` | Place the collectible above the grass and use the app icon as the favicon. |
| `ui/font/pixel_font.fnt` and `ui/font/pixel_font.png` | Use the bitmap metrics and atlas to prepare the title and digit glyphs. Keep equivalent HTML text for accessibility and fallback. |

Set CSS variables in `app/app.css` for sky **#6DC2CA** from `project.godot`, outline **#222034**, cream **#F8F7E8**, and gold **#FFD94D** from `tools/generate_items.py`. Use the HUD panel color **#212133** from `assets/ui/theme.tres`. Use gold for digits and cream for labels on the panel, dark text over the sky. Preserve the PNGs' original greens. Scale sprites in whole pixels with `image-rendering: pixelated`.

## 2. Replace the starter route

- Keep the existing index route in `app/routes.ts` and pre-render it at build time with runtime SSR disabled. Replace `Welcome` in `app/routes/home.tsx` with a semantic main section, one heading, a countdown component, and decorative scene layers. Replace starter metadata with the game name and a launch description.
- In `app/root.tsx`, match the document language to the approved copy and link the favicon. Remove the starter Inter request if unused. Replace the automatic dark theme in `app/app.css` so the game colors stay consistent.
- Use fixed-width digits to prevent movement every second. Hide decorative sprites from assistive technology. Disable sprite motion and cloud drift for reduced motion. Provide a pause control for ongoing motion and timer updates, keeping the launch date visible.

## 3. Configure the launch and countdown

- Launch at **00:00 on 18 December 2026 in Lisbon**, the instant 17 December ends. In `app/launch.ts`, set the target to `2026-12-18T00:00:00+00:00` and the display zone to `Europe/Lisbon`. Use the same instant worldwide for both platforms.
- Render the Portuguese date and Lisbon time in a `time` element before launch, including when JavaScript is unavailable. The loader checks the launch date at build time. For builds published before launch, the browser switches to the buttons at midnight or on a later visit.
- In `app/components/Countdown.tsx`, render the same initial markup at build time and on the first client render. Start the clock after mount. Each second, calculate the remaining time from the target and current time, round up to whole seconds and clamp at zero. Recalculate on tab return or resume. Clear timers and listeners on unmount or expiry.
- At zero, replace the countdown and date with “A aventura começa agora!” and the actions below. Announce the change once, keeping per-second updates silent. Play the jump only for visitors who witness the transition.

### Launch actions for version 1.0.1

| Button | Public URL | Behavior |
| --- | --- | --- |
| Jogar no navegador | `/play/` | Open the game in the same tab. Browser Back returns to the homepage. |
| Descarregar APK para Android | `/downloads/MiguelWorld-1.0.1.apk` | Download the verified release file through a native link with the `download` attribute. |

Use **`/play/`**. It describes the action and leaves `/game/` for the homepage artwork it already serves. The trailing slash lets the game load its files relative to the correct directory. Keep this URL stable across releases. A normal anchor loads Godot as its own document, so there is no need for a React route, iframe or additional pre-render target. The homepage stays lightweight until someone chooses to play.

## 4. Prepare the release files

Use `../dino-game/build/host/` as the local source directory. Keep the two original files unchanged. Never expose local filesystem paths in the HTML.

1. **Web** — Extract the nine files in `MiguelWorld-1.0.1-web.zip` directly into a clean `public/play/` directory. Check for `public/play/index.html`, the script, both audio worklets, icons, splash image, `index.pck` and `index.wasm`. Preserve the filenames. The archive passed its integrity check. The export is single-threaded and uses WebGL 2.0.
2. **Android** — The supplied `android/MiguelWorld-1.0.1.apk` identifies itself as `com.miguelworld.game`, version 1.0.1, code 2. Android SDK Build Tools 35.0.1 reported `DOES NOT VERIFY` and `Missing META-INF/MANIFEST.MF`. Obtain a release signed with the game's intended key, then run [apksigner verify](https://developer.android.com/tools/apksigner) and confirm the signing certificate. Test installation on Android before copying the verified APK to `public/downloads/MiguelWorld-1.0.1.apk`. Exclude the debug APK.
3. **Packaging** — Keep generated release files out of Git. Stage them locally before building the cPanel ZIP. For a future automated build, supply those same artifacts to the build environment. Clear stale release files before staging each version.

## 5. Connect the buttons

- Set `launch.web` and `launch.apk` in `app/launch.ts` to the public URLs above. Keep the shared Lisbon countdown unchanged.
- In `app/routes/home.tsx`, check the staged web files independently of the APK. The current APK check tests file presence and size only. Verify signing before staging. Keep the existing development and production build directories.
- In `app/components/Countdown.tsx`, keep the buttons hidden until launch. Enable each available platform independently. Show “APK para Android em breve” or “Versão web em breve” when its files are unavailable. Recheck availability when the countdown ends.
- Update the README with the release paths and staging steps. Keep `ssr: false` and pre-render only the homepage.

## 6. Verify and publish

- Run `node --test tests/launch.test.mjs`, `npm run typecheck` and `npm run build`. Package the contents of `build/client/` with the homepage at the ZIP root and the game under `play/`. Include the signed download only when ready.
- Serve the extracted ZIP over HTTPS. Confirm that `/play` redirects to `/play/`, direct visits and reloads open Godot, and the host serves `index.wasm` as `application/wasm`. Ensure the host serves the game files before any homepage rewrite.
- Simulate 17 December at 23:59:59 Lisbon time, midnight and a fresh visit after launch. Verify both the web-only and full release states. Check that the homepage downloads no game engine files before Play is selected.
- Test keyboard and touch controls, audio after interaction, saved progress after reload and Back navigation. Compare the downloaded APK checksum with the verified release.
- On cPanel, extract the deployment ZIP into the domain's document root. Published files are directly accessible even when buttons are hidden. If early access matters, publish the game and APK at launch and refresh the homepage data at the same time.
