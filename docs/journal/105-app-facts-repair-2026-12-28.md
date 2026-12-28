# 105 — App facts repaired against the released app, 2026-12-28

Session type: manual session, asked for by Karol ("we need to check also the websites ... check what we have in the app, what should go and be edited on the website"). The repo is public, so this entry describes everything qualitatively.

## How it was checked

Every sentence that names the app was pulled by script from all posts, the compare and guide pages, the home page, the tool pages, `llms.txt` and the nine translated languages, and read against a map of the app made from its code. Where the site and the map disagreed, the code of the version in the App Store today (2.5.1) decided.

## What was wrong

| | Statement on the site | True in 2.5.1? | What the app does | Repair |
|---|---|---|---|---|
| A | "24 translations" | No | 34 translations in 14 languages | 34 everywhere; `facts.json` too |
| B | With Auto-rotate on, the widget shows "random" verses, "a queue of about 90" | No, since app 2.4 | It moves through the app's own list of 365 well-loved verses, one for each day of the year, in the reader's translation | "well-loved verses", "a list of 365" |
| C | Auto-rotate verses is "off by default" | No, since app 2.4 | The widget set-up asks "Want a fresh verse?" | The words are gone; "optional" stays |
| D | Auto-rotate exists only in the widget setup; never both | No, since app 2.4 | Wallpaper users see the setting too; it changes a widget, never the wallpaper | Reworded |
| E | "The app sets whole verses" only | Half | Search brings in one whole verse; its text can be edited on Home, and Write takes your own words | Reworded in four posts |

Checked and right, so left alone: iOS 15 and iOS 16 for Lock Screen widgets, 10 app languages, 15 Faith Wallpapers, own photos, gradients, widget sizes, hourly / 8 hours / daily, the wallpaper keeps its verse until another is chosen, one verse at a time, Update Wallpaper Now, Change Setup Mode clears the verse, iPhone only. No page promises Android, an iPad version or a price.

## Pages changed

| Page | Repairs |
|---|---|
| /llms.txt | A, B, C, D |
| compare pages (vs YouVersion, vs Hallow, best lock screen apps) | A, B, C |
| facts file (hero, stats band, home FAQ, structured data) | A |
| /de home page | B, C |
| /de guide: bible-study-tools-ios | A |
| /de guide: daily-scripture-lock-screen | A, B, C, D |
| /de post: christmas-bible-verse-lock-screen-iphone | A |
| /de post: new-year-bible-verses-lock-screen | A |
| /de wallpaper maker | A, B, C |
| home page | B, C |
| wallpaper maker | A, B, C |
| /es home page | B, C |
| /es guide: bible-study-tools-ios | A |
| /es guide: daily-scripture-lock-screen | A, B, C |
| /es post: christmas-bible-verse-lock-screen-iphone | A |
| /es post: new-year-bible-verses-lock-screen | A |
| /es wallpaper maker | A, B |
| /fr home page | B, C |
| /fr guide: bible-study-tools-ios | A |
| /fr guide: daily-scripture-lock-screen | A, B, C, D |
| /fr post: christmas-bible-verse-lock-screen-iphone | A |
| /fr post: new-year-bible-verses-lock-screen | A |
| /fr wallpaper maker | A, B, C |
| /it home page | B, C |
| /it guide: bible-study-tools-ios | A |
| /it guide: daily-scripture-lock-screen | A, B, C |
| /it post: christmas-bible-verse-lock-screen-iphone | A |
| /it wallpaper maker | A, B |
| /ko home page | B, C |
| /ko guide: daily-scripture-lock-screen | A, B, C |
| /ko post: christmas-bible-verse-lock-screen-iphone | A |
| /ko post: new-year-bible-verses-lock-screen | A |
| /ko wallpaper maker | A, B, C |
| /pl home page | B, C |
| /pl guide: bible-study-tools-ios | A |
| /pl guide: daily-scripture-lock-screen | A, B, C, D |
| /pl post: christmas-bible-verse-lock-screen-iphone | A |
| /pl post: new-year-bible-verses-lock-screen | A |
| /pl wallpaper maker | A, B, C |
| /pt home page | B, C |
| /pt guide: bible-study-tools-ios | A |
| /pt guide: daily-scripture-lock-screen | A, B, C |
| /pt post: christmas-bible-verse-lock-screen-iphone | A |
| /pt post: new-year-bible-verses-lock-screen | A |
| /pt wallpaper maker | A, B |
| /ru home page | B, C |
| /ru guide: daily-scripture-lock-screen | B, C |
| /ru post: christmas-bible-verse-lock-screen-iphone | A |
| /ru wallpaper maker | A, B, C |
| /zh-hans home page | B, C |
| /zh-hans guide: daily-scripture-lock-screen | A, B, C |
| /zh-hans post: christmas-bible-verse-lock-screen-iphone | A |
| /zh-hans post: new-year-bible-verses-lock-screen | A |
| /zh-hans wallpaper maker | A, B, C |
| English guide pages | B, C |
| /blog/best-christian-app-for-iphone-2026 | B, C |
| /blog/best-christian-wallpaper-app-iphone | B, C |
| /blog/best-free-bible-app-iphone | B, C |
| /blog/better-is-one-day-in-your-courts-lock-screen | A |
| /blog/bible-app-vs-olive-tree | B, C |
| /blog/bible-memorization-apps-iphone | B, C |
| /blog/bible-reading-plan-widget-iphone | C |
| /blog/bible-study-group-iphone-tools | A, B |
| /blog/bible-verse-lock-screen-iphone | B, C |
| /blog/bible-verse-widget-iphone | A, B, C |
| /blog/bible-verses-for-athletes-lock-screen | A |
| /blog/bible-verses-for-sleep-lock-screen | A |
| /blog/christian-lock-screen-for-men | A |
| /blog/christian-morning-routine-iphone | B |
| /blog/christmas-bible-verse-lock-screen-iphone | A |
| /blog/daily-scripture-wallpaper-iphone | B |
| /blog/encouraging-bible-verse-wallpaper-iphone | A, B, C |
| /blog/faithwall-vs-bible-app | B |
| /blog/faithwall-vs-glorify | B, C |
| /blog/faithwall-vs-hallow | B |
| /blog/faithwall-vs-lectio-365 | B |
| /blog/faithwall-vs-pray-com | B |
| /blog/free-christian-apps-iphone-comparison | B, C |
| /blog/isaiah-41-10-wallpaper-iphone | A, B, C, E |
| /blog/jeremiah-29-11-wallpaper-iphone | A |
| /blog/lock-screen-verses-for-anxiety | B, C |
| /blog/love-the-lord-your-god-with-all-your-heart-lock-screen | A, B, C, D, E |
| /blog/morning-prayer-routine-iphone | B, C |
| /blog/one-year-bible-plan-iphone | B |
| /blog/philippians-4-13-wallpaper-iphone | A, B, C, E |
| /blog/prayer-reminders-on-iphone | B |
| /blog/praying-through-the-psalms-app | B |
| /blog/psalm-91-wallpaper-iphone | A |
| /blog/renew-your-mind-iphone-setup | B, C |
| /blog/rotating-bible-verse-wallpaper-iphone | B, C |
| /blog/scripture-based-prayer-prompts | A, B, C |
| /blog/scripture-habit-tracker-iphone | B, C |
| /blog/scripture-wallpaper-for-iphone-free | A |
| /blog/short-bible-verses-for-lock-screen | A, B, C |
| /blog/the-joy-of-the-lord-is-my-strength-lock-screen | A, D |
| /blog/this-is-the-day-the-lord-has-made-lock-screen | A, B, C, E |
| /blog/verse-of-the-day-lock-screen-iphone | A, B, C |
| /bible-verse-of-the-day | B, C |
| /bible-verse-wallpaper-maker | A |

No dates were moved: these are one-sentence fact fixes, the same rule as p78. No title, heading or link was changed.

## The machine

- `scripts/lint-facts.mjs`: new rule `widget-random` fails "random verses" and "off by default" about the app's widget. The ban on "no account" is gone (the app has none). Offline may be said with "once" the translation is on the phone.
- `.claude/skills/faithwall-blog/SKILL.md`, Product facts: the points above, own words, the 2027 and Lent lists.
- Nine briefs and one cluster note carried the old facts and were corrected.

## Verified

Typecheck 0 errors, 171 of 171 pages built, lint-facts 0 FAIL on the change, engine tests 140 of 140, dedupe and page checks 0 FAIL. `lint-facts --all` shows three known lines, all on the page below.

## Still open

- `/random-bible-verse` and its nine language versions still say B and C in two sentences. That page may not be edited before 2027-01-08 (p106). Queued as p112.
- The legal pages were not touched. They call the widget "rotating", and the EULA says it "then shows random verses". Karol's call, in `TODO-KAROL.md`.

## Added the same day: legal pages

Karol left the open question to the session. The three outdated descriptions of the widget (privacy policy, terms, EULA) now say what the app does, and the "Last updated" dates moved. Later the same day the offer wall paragraph was removed as well: the released code has no ad software. The statistics service (Mixpanel) is named since the same evening, with the wording Karol approved.
