# 114 — Pull-down at the top no longer pulls the page apart, 2026-12-29

## What Karol asked
On faithwall.app in Google Chrome on an iPhone 17 Pro, pulling the page down at the very top: "it messes up the layout like this. It doesn't feel really smooth. Could you please look into it and make it smooth." Then: "or don't make it change positions?" The pull itself stays (they reload with it).

## What was found
Two causes that added up, opening a hole between the bar and the downloads pill:
1. The bar was `position: fixed`. In a pull-down the content moves and a fixed bar stays.
2. A script in `Navigation.tsx` (added 2026-05-19, commit ae86041, meant for a browser address bar lying over the page) computed `innerHeight - visualViewport.height - offsetTop` and wrote it to `--browser-top-inset`. In a pull-down `offsetTop` is negative, so it read the pull as a bar of up to 120 px and pushed the bar padding and the whole hero down by that much. The formula measures the bottom edge, so it could never see a bar at the top.

Safari on iOS 26 does not show it: its pull-to-refresh moves the whole web view. Chrome for iOS scrolls the page to a negative position, as a plain WKWebView does, so that is where it was reproduced.

## What was decided
- The bar sits in a zero-height `sticky top-0` slot, first in the page flow: same place and look, part of the page at the top, floating once scrolled. Short or pinch-zoomed viewports: `relative` (scrolls away, as before).
- The inset script and `--browser-top-inset` are gone (bar, menu panel, hero). Nothing may derive a size from the scroll position or `visualViewport`.
- No `overscroll-behavior` on the page, no new scroll listener. Hero sizes already use small viewport units.

A new page using `<Navigation />` must keep it a direct child of the full-height page wrapper, with no `overflow` on any ancestor, or the bar stops floating.

## Built
`src/components/Navigation.tsx`, `src/components/Hero.tsx`, `src/index.css`.

## Verified
- WebKit in the iOS 26.5 Simulator (iPhone 17 Pro), a WKWebView and Safari, local production build, slow drag held for 6 s by an XCUITest, shift of each element read from the video frames. WKWebView before: content 832 px, bar 360 px. After: bar, pill, title, button, iPhone and background crosses all 474 px, English and German. Safari: all equal before and after.
- Same run: scrolled (bar floats), menu open, back at the top, English and German.
- Chromium and WebKit (Playwright), before and after at 390 and 1280 px on six page types: same positions at rest and scrolled, `/#features` lands at 100 px, layout shift unchanged, short viewports scroll the bar away, no page errors.
- The first run of that check found a fault the sticky bar brought in: keyboard focus on it scrolled the page up (up to 392 px) because of `scroll-padding-top: 100px`. Fixed with `.site-bar :is(a, button) { scroll-margin-top: -100px }`; focus then moves 0 px, as before.
- Gates: typecheck, build (177 routes), engine tests 140/0, lint-facts self-test (275, 0 failed) and diff (0 FAIL, 6 WARN dist-not-in-sitemap), lint-i18n, i18n verses, dedupe and page checks (0 FAIL), scale guard (0 new pages).

## Open
- Not tried in Chrome for iOS itself (the Simulator has no Chrome) or on a real phone.
- The two phone media queries on screen height (`min-height:720px`, `max-height:620px`) would move the iPhone if Chrome resizes its web view when its bars hide. Not seen in Safari; not testable for Chrome here.
- The QuranWall site has the same bar and the same script; the NoteWall site has a fixed header (no script). Neither was changed in this session.
