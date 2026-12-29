# 106 — The site for FaithWall 3.0 (prepared 2026-12-28, not online before 3.0 is)

Session type: manual session, second half of entry 105. **Everything in this entry sits on the local branch `site/app-2.6` and goes online only after FaithWall 3.0 is in the App Store.** The number 106 may change at the merge if another entry took it.

## Every page against the app map

Pulled by script: every sentence about the app in all posts, guides, compare pages, tool pages, the home page, `llms.txt` and the nine translated languages, read against the app map (public short form: `docs/app-facts.md`). "Today" is 2.5.1, the version in the App Store on this day.

| Page | Statement | True today (2.5.1)? | True with 3.0? | What was done |
|---|---|---|---|---|
| Home, all 10 languages | The verse stays until you choose another | Yes | Yes, unless the daily verse is switched on | One sentence added; new section "A new verse every day"; new question in the FAQ |
| /daily-scripture-lock-screen (English and 9 languages) | "New verse every day? Only with the widget, the wallpaper stays fixed" | Yes | No | Answer rewritten per iOS version |
| /blog/verse-of-the-day-lock-screen-iphone | Daily change only with the widget (four places) | Yes | No | Four places rewritten |
| /blog/daily-scripture-wallpaper-iphone | Wallpaper stays until you pick a new verse (two places) | Yes | Half | iOS 27 added |
| /blog/rotating-bible-verse-wallpaper-iphone | "Rotation is a widget setting, not part of the wallpaper" | Yes | No | Sentence rewritten; full re-read is p115 |
| /blog/best-christian-wallpaper-app-iphone | "Do these apps change the verse automatically?" answered with no | Yes | No | Answer rewritten |
| /blog/lock-screen-verses-for-anxiety | "Will FaithWall change my verse for me? No." | Yes | No | Answer rewritten, names the list "When I'm anxious" |
| /blog/isaiah-41-10-wallpaper-iphone, /blog/philippians-4-13-wallpaper-iphone, /blog/the-joy-of-the-lord-is-my-strength-lock-screen, /blog/this-is-the-day-the-lord-has-made-lock-screen | "Will the verse change by itself? No." | Yes | No | Answers rewritten, each in its own words |
| /blog/love-the-lord-your-god-with-all-your-heart-lock-screen | Other verses appear only in the widget | Yes | No | Sentence rewritten |
| /best-bible-verse-lock-screen-apps | Wallpaper never rotates; 15 Faith Wallpapers | Yes | No | iOS 27 added; 32 |
| /bible-verse-wallpaper-maker (10 languages) | 15 Faith Wallpapers | Yes | No | 32 |
| /bible-verse-of-the-day | "The wallpaper does not change on its own" | Yes | No | iOS 27 added |
| /llms.txt | "The wallpaper never changes by itself"; "never changes in the background" | Yes | No | Rewritten; lists, help and the two new pages added |
| About 25 more posts and compare pages | "It stays until you pick another" | Yes | Yes: the daily verse is off until switched on | Left alone |
| Posts with set-up steps | Pick a verse, Apple Shortcut, tap Allow | Yes | Yes, only less detailed than the app now is | Left alone; depth is p113 |
| /blog/new-year-bible-verses-lock-screen | 2027 list, 1 January first | Yes | Yes | Left alone |
| All pages | 34 translations, 10 app languages, iOS 15 and 16, widget sizes and times, iPhone only | Yes | Yes | Left alone |
| /random-bible-verse and its languages | Two old widget sentences | No | No | Frozen until 2027-01-08 (p112) |
| /privacy-policy, /terms-of-use, /eula | Widget called "rotating" or "random" | No | No | Corrected and live on 2026-12-28, Mixpanel named |
| Any page | Files, folders, "Replace", camera, iPad, hourly wallpaper | Not on the site | | Nothing to do |

One-sentence fact corrections move no dates (precedent p78), so page-checks prints an honest-dates warning for the touched posts.

## New on the branch

- **Home:** the section `EveryMorning` between the features and "How it works", in all 10 languages, with the words the app itself uses: daily verse, drawn set-up, help that names the reason, the four lists, photographs. Title and meta untouched.
- **/features** ("What FaithWall does"): daily verse per iOS version, lists, Bibles, pictures, widgets, and what the app can't do. The site had no such page.
- **/help** ("FaithWall help"): verse not showing, set-up for iOS 27 and 26, iOS 16 to 18, iOS 15, switching on the daily verse, the widget, blurry words, seven questions, contact. One page, not one per iOS version: single pages would be thin. It answers brand questions; `/blog/bible-verse-lock-screen-iphone` keeps the general how-to.
- Both pages are English only (the language layer is closed), linked from the home section and the footer, in the sitemap, prerender and IndexNow lists. No FAQPage or HowTo markup.
- **Photographs:** eleven small WebP files in `public/app/photos` (4 to 52 KB), from the app's own Faith Wallpapers.
- **Screenshots:** none yet, on purpose. `src/data/appShots.ts` has ten named places; a picture appears on its page as soon as its line is added, and until then nothing shows. Only real screens of the released build.
- **`docs/app-facts.md`:** the public source for product facts, named in the blog skill and in SEO-STRATEGY §11.
- **lint-facts:** a daily wallpaper verse is allowed when the sentence names iOS 27 or the app's switch; hourly, on every unlock and random stay wrong. Four new self-test cases.
- **Queue:** p113 to p117, one a week from 2027-01-18, each with the condition that 3.0 is live. Four refreshes of pages that already own their question, one candidate for a new post that must pass the demand test first.

## Checks

Typecheck 0 errors, build 173 of 173 pages, lint-facts on the change 0 FAIL, self-test 275 of 275, check-i18n and lint-i18n 0, dedupe gate 0 FAIL, page-checks 0 FAIL, engine tests 140 of 140. Looked at in headless Chrome at 390 and 1280 px: no sideways scrolling, layout shift at most 0.001, no console errors.

## Added later the same day

The app session answered: the whole first set-up on iOS 18 was walked through in a simulator, iOS 15, 16 and 17 by nobody. So `/help` has iOS 18 in full, one sentence for iOS 16 and 17, and no step list for iOS 15. The widget steps say "Lock Screen, not Home Screen".

## Later: the update is called 3.0

Karol decided on one bigger update, 3.0, instead of 2.6. The texts of the branch say 3.0; the branch and this file keep their names. 3.0 also brings a new tour, a calmer Settings page and a new page for changing the verse, so every path through Settings and every button name on `/help`, `/features` and in `docs/app-facts.md` is read again against the 3.0 build before the merge. The privacy policy says "versions before 2.6" (true, 2.5.1 is the last one) and becomes 3.0 with the release.

## When 3.0 is live

1. Read `docs/app-facts.md` against the released build (button names, 32 pictures, 6:00). The app session announced a button "Put it on my Lock Screen" after a change of photo, style or verse. It was not in the committed code on this day: if the release has it, `/help` (text size, changed Bible) and `docs/app-facts.md` name it instead of Update Wallpaper Now.
2. Merge origin/main into the branch; renumber this entry and p113 to p117 if taken; set the six `lastmod` dates in `scripts/generate-sitemap.mjs` to the day.
3. The app pictures are drawn, not screenshots: compare them once with the released build (`src/components/app-demo/`).
4. Build, all gates, push, check the live pages and the sitemap, IndexNow `--all`.
5. No page makes a promise about what data the app collects; the privacy policy has to be true for the version that is live that day and for people on older versions.
6. Take "not online" out of the status line in `docs/README.md`.

## The app itself on the home page (28 December, evening, first piece)

Karol: "they can actually use the app in the website ... model themselves everything from vector ... I don't want them to use the screenshots from my phone." The hero has two drawn iPhones now: the app (Home, Change your verse, the four feeling lists, the picked verse) and the Lock Screen it sets. A tap on a verse and "Make It Mine" puts it on the Lock Screen beside it; on a phone the Lock Screen takes the app's place.

- Code: `src/components/app-demo/` (HTML, CSS, SVG; sizes in the app's points), words and verses in `src/data/appDemo/en.json`, modelled on the app's commit 7f65848. The only picture is the app's photograph Evening Shore.
- Apple's own fonts cannot be served from the site: Apple devices use them where the browser allows it, others get DM Sans and the site's serifs.
- Not yet: search, All books, Write my own, Text Style, Edit Verse Text and Settings are drawn but do nothing; the other nine languages still show the English app; every other section and page. They follow after Karol has seen this one.

## The hero stays, the app gets its own places (28 December, night)

Karol: "no need to change the hero section ... if you want to add some new sections about what we do or how we do stuff, you can ... really great and minimalistic design ... more sub pages of the sections of the feature that you actually have." This replaces the hero part of the section above.

- **Hero:** exactly the live one again.
- **Home, new section "Try it"** (`src/components/TryApp.tsx`): the drawn app beside the Lock Screen it sets, usable, in all 10 languages. Words come from the app's own string files, verses from each language's Bible (`src/data/i18n/<lang>/app-demo.json`, filled by `scripts/i18n-verses.mjs`). Write my own and Edit Verse Text work; search, All books, Text Style and Settings answer with "This part is in the app." The lists show the first eight verses in the app's order; the app has 30. Nothing typed is stored or sent.
- **Home, features and steps:** the app's own photographs instead of the older drawn backgrounds; steps 2 and 3 show the 3.0 pages. The pictures in the page's search data are five drawings in `public/app/screens`; `public/assets/slideshow` (old store pictures) is no longer used by any page.
- **/features** is an overview now, one drawn screen per feature. Four pages under it: `/features/change-your-verse`, `/features/daily-verse`, `/features/wallpapers`, `/features/widgets` (English only). They say what FaithWall does; the guides on the blog keep the search questions.
- **/help** has the set-up screens as drawings. `src/components/app-demo/GuideScreens.tsx` holds twelve screens modelled on the app's code; `AppShot` and `appShots.ts` are gone.
- **Texts read against 3.0:** set-up order in 19 posts (verse first, then big or small), the random-verse pages in 10 languages (the widget never draws random verses), `llms.txt`, `docs/app-facts.md`. The calmer Settings page announced earlier is not part of 3.0.
- **Daily verse:** "also while the iPhone is locked" was seen on a real iPhone with iOS 27. It is always said with both limits: switched on once, and another Lock Screen that is showing is left alone.
- **New posts:** none. The pause on new posts stands; feature topics wait in the queue (p113 to p117).
