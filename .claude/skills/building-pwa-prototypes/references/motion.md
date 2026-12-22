# Motion

Read this when adding or fixing transitions between screens, sheets or touch feedback.

## Screen changes

Use the View Transitions API, with the direction in an attribute. Without support, or with `prefers-reduced-motion`, swap directly with no animation:

```ts
function navigateWith(direction: 'forward' | 'back', swap: () => void) {
  document.documentElement.dataset.direction = direction;
  if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();
  document.startViewTransition(() => flushSync(swap)); // flushSync from react-dom
}
```

```css
:root { --ease-ios: cubic-bezier(0.32, 0.72, 0, 1); }
.phone { view-transition-name: screen; }
::view-transition-group(root) { animation: none; }
:root[data-direction='forward']::view-transition-old(screen) { animation: 420ms var(--ease-ios) both recede; }
:root[data-direction='forward']::view-transition-new(screen) { animation: 420ms var(--ease-ios) both enter; }
:root[data-direction='back']::view-transition-old(screen) { z-index: 1; animation: 380ms var(--ease-ios) both leave; }
:root[data-direction='back']::view-transition-new(screen) { animation: 380ms var(--ease-ios) both return; }
@keyframes enter { from { transform: translateX(100%); } }
@keyframes recede { to { transform: translateX(-30%); } }
@keyframes leave { to { transform: translateX(100%); } }
@keyframes return { from { transform: translateX(-30%); } }
```

- In the desktop device frame, set `overflow: clip` and the same `border-radius` on `::view-transition-group(screen)`.
- **Elements that stay between screens** (logo, header): give them the same `view-transition-name` on both screens, and they slide on their own.

## Rules

- Animate only `transform` and `opacity`.
- Durations: 150 to 250 ms for touches (a pressed button at `scale(0.97)`, a switch); 300 to 420 ms for screens and bottom sheets. Curve `ease-out` or `--ease-ios`.
- Blur and animated shadows are heavy on simple phones: blur only elements that do not move.
- Every CSS block with an animation has a `@media (prefers-reduced-motion: reduce)` block that turns it off.
- Check smoothness on a real low-end Android phone.
