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
             Hora de Lisboa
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

### Launch actions

Use two prominent links styled like the game's buttons. Stack them on narrow screens.

| Label | Destination | Behavior |
| --- | --- | --- |
| Descarregar APK para Android | `/downloads/MiguelWorld.apk` | Direct download using a native anchor with the `download` attribute. |
| Jogar no navegador | [https://example.com](https://example.com) | Open the web game in the same tab. Keep this temporary URL in `app/launch.ts` for easy replacement. |

The Android preset exports to `../dino-game/build/android/MiguelWorld.apk`. To include the signed release APK, copy it into the website at `public/downloads/MiguelWorld.apk` before running `npm run build`. The loader checks `public/downloads/` in development and `build/client/downloads/` during the production build. Until then, show “APK para Android em breve” in place of a broken download link. If the file must remain private before midnight, schedule publication at launch since hiding a public link does not restrict direct access.

## 4. Verify before publishing

- Run `node --test tests/launch.test.mjs`, `npm run typecheck` and `npm run build` in the website repository. Serve the production build and check for hydration warnings and missing assets.
- Simulate 17 December at 23:59:59 Lisbon time and verify one second remains. Check the transition at midnight, a backgrounded tab, and a fresh visit after launch. Verify that visitors in different time zones reach zero at the same instant.
- Check 320 px mobile, landscape phone, and desktop layouts, 200% zoom, keyboard operation, reduced motion and screen-reader output. Compare the artwork against the jungle scene and verify that the Android link downloads the signed APK and the web link opens `https://example.com` until the game URL is supplied. Test the missing-APK fallback too.
