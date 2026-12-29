# 115. A small entrance, the short menu, phone details (2026-12-29)

## What Karol asked
- "Please use cooler animations on the home page to reveal stuff, on FaithWall and QuranWall."
- "We can do smoother animations when I click the mobile menu." Then: yes to the menu with fold-outs, like QuranWall.
- "Focus on details like these."
- Last word on the entrances: "really smooth, not too chaotic, not too big".

## What was built (branch `site/light-comes-in`, not pushed by this session)
- **Entrance.** The first screen fades and glides up 12 px (the phone 20 px), 800 ms, 70 ms apart, then the clock and
  verse fade into the phone. A section fades in and glides 14 px once, 700 ms, when 12 % of it is on screen; what is
  already passed or in the middle of the screen is simply there. Not again on back and forward. CSS opacity and
  transform only; reduced motion shows everything at once. LCP text starts at opacity .01 so it counts as painted.
- **A larger version was built first (`5602cc7`) and dropped** the same day on Karol's word: line masks, tilts, drawn
  icons, a verse card moving onto the Lock Screen. The last commit reverts it; do not bring it back.
- **Menu.** Features, How it works, Guides (fold, five guides and All guides), Free tools (fold), Help, Get the app.
  One list for the bar and the phone (`useMenu` in `Navigation.tsx`, `MobileMenu.tsx`). Comparisons and the blog left the
  menu and stay linked in the footer. Translated pages list only what exists in their language and keep the full row
  from 1280 px (at 1024 it wrapped to two and three lines).
- **Details.** Back returns to the place left (`ScrollManager.tsx`, same as QuranWall); section links land 32 px under
  the bar and contents links on `/features` and `/help` no longer land low; press state on buttons and links; 44 px
  touch areas (`.tap`, and the footer on touch screens); questions fold like the menu; section titles balance both
  lines (a forced `<br>` stops browsers from balancing).

## Verified
- Gates on the final build: typecheck, build 177 of 177, engine tests, facts lint (0 FAIL, 6 WARN), i18n lint and
  verses, dedupe (0), page checks (0 FAIL, 24 WARN), scale guard. eslint on the touched folders: one error, in the
  unchanged `src/lib/wallpaper.ts`.
- Live against new, alternating, 4x CPU and a slow network, median of 7: LCP 512 to 472 ms (English), 484 to 452 ms
  (German); layout shift 0.0019 to 0.0015 and 0.0044 to 0.0038; scrolling frames at most 17 ms. One frame of 67 to 83 ms
  at load in both, live too (the page's own start).
- Nothing left hidden: Chromium and WebKit, English and German, 390 and 1280, after slow scroll, jump to the end,
  reload, `#faq` and back.
- Menu at 4x CPU: longest frame 33 ms, layout shift 0, Escape and a tap beside close it, focus returns, closed menu not
  focusable, Tab stays inside, page does not move on a touch tap, no dead link in any language.
- Pull-down held in the Simulator: bar, badge, title, buttons, phone and background all move 474 px.

## Open
- The rows inside the drawn app phone ("Try it") are 34 to 41 px high: they are a picture of the app at its own size.
- Not tried on a real iPhone or in Chrome for iOS; Karol is testing on the phone.
