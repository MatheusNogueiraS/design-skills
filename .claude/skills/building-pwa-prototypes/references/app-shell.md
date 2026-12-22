# From browser to app

Read this when turning the prototype into an installable app, or when the status bar, the icon or the top spacing is wrong on a phone.

## Contents

- [index.html](#indexhtml)
- [public/manifest.webmanifest](#publicmanifestwebmanifest)
- [Detect the installed app](#detect-the-installed-app)
- [Hosting](#hosting)
- [Status bar without pushing the layout](#status-bar-without-pushing-the-layout)
- [What to tell the user](#what-to-tell-the-user)

## index.html

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#TOP_COLOR_OF_THE_FIRST_SCREEN" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-title" content="Short name" />
<meta name="robots" content="noindex, nofollow" />
<link rel="icon" type="image/png" href="/icons/icon-192.png" />
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />  <!-- 180 × 180 -->
<link rel="manifest" href="/manifest.webmanifest" />
```

## public/manifest.webmanifest

Write it by hand. Add `vite-plugin-pwa` only when the prototype must work offline.

```json
{
  "name": "Name (protótipo)",
  "short_name": "Short name",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#SPLASH_COLOR",
  "theme_color": "#SPLASH_COLOR",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

- **Name:** the full name says it is a prototype, so nobody mistakes it for the real app.
- **Icons:** the brand symbol from the design file on the main color. The maskable version keeps a 20% safe margin.

## Detect the installed app

iPhone does not always report `display-mode`: test `navigator.standalone` too. In `main.tsx`, before rendering:

```ts
if (matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone) {
  document.documentElement.classList.add('app-installed');
}
```

## Hosting

Rewrite every path to `/index.html` and send `X-Robots-Tag: noindex`. On Vercel, in `vercel.json`:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "headers": [{ "source": "/(.*)", "headers": [{ "key": "X-Robots-Tag", "value": "noindex, nofollow" }] }]
}
```

Installing needs HTTPS: test on the published link. `npm run dev -- --host` on the same Wi-Fi is only for adjusting layout.

## Status bar without pushing the layout

Goal: the status bar area has the color of the top of each screen, as in the design file, and the content starts where the design file says.

1. **The page does not scroll; only each screen's content does.** Use `height: 100%`, because `100vh` and `100dvh` get the height wrong in the installed iPhone app. `overscroll-behavior: none` stops the bounce from showing a white background.

   ```css
   html, body, #root { height: 100%; }
   html, body { overflow: hidden; }
   body { position: fixed; inset: 0; }
   * { overscroll-behavior: none; }
   ```

2. **Do not use `apple-mobile-web-app-status-bar-style="black-translucent"`.** Observed on iOS 26: it shortens the screen (a white band at the bottom) and blurs the top of every screen. Leave the meta out.
3. **iPhone (observed on iOS 26):** it paints the status bar area with the color of a fixed, opaque, full-width element at the top, taller than 10 px. Without one, the top is blurred. It also keeps the first color it saw, so recreate the strip when the color changes (`key={color}` in React):

   ```tsx
   const topColor: Record<string, string> = { Splash: '#COLOR', Home: '#COLOR' }; // screens not listed: white
   const color = topColor[screenName] ?? '#ffffff';
   <div key={color} className="top-strip" style={{ backgroundColor: color }} aria-hidden />
   ```

   ```css
   .top-strip { display: none; }
   .app-installed .top-strip {
     display: block; position: fixed; top: 0; left: 0; right: 0;
     height: 12px; z-index: 1000; pointer-events: none;
   }
   ```

4. **Android:** the status bar uses `theme-color`. Update the meta together with the strip:

   ```ts
   document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
   ```

5. **Top spacing:** the design file's top padding (for example 48 px) already counts the drawn status bar. In the browser, use `max(48px, env(safe-area-inset-top))`. Installed, the status bar sits outside the page, so reduce the padding by the real difference in the frame (status bar height in the design file minus the gap left under it):

   ```css
   .screen { padding-top: max(48px, env(safe-area-inset-top)); }
   .app-installed .screen { padding-top: 16px; }
   ```

6. **Bottom:** fixed buttons and bars add `env(safe-area-inset-bottom)` to their padding.

**Done when:** on an iPhone and an Android phone, with the app installed, every screen shows the status bar in the top color of the design file, with no blur and no white band at the bottom, and the first element sits at the same distance from the top as in the design file.

## What to tell the user

- Install on iPhone: Safari → Share → Add to Home Screen, with "Open as Web App" on. On Android: Chrome → menu → Install app.
- iPhone caches the icon: to see a new icon, delete the shortcut and add it again.
- The installed app has storage separate from Safari.
