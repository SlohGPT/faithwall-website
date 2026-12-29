# FaithWall app facts for the website

The source for every sentence this site writes about the app. It is the public short form of the app map that is made from the app's code; the full map lives in the private app documentation (`docs/app-maps/FaithWall.md` in the ASO repo). If the two differ, or something is missing here, ask before writing. Never fill a gap with a guess.

- **App version:** 3.0 (build 34), in the App Store since 29 December 2026. Numbers that also sit in `src/data/facts.json` (translations, app languages, minimum iOS) must match it.
- **When a new version ships:** this file changes first, then the skill's Product facts, then the pages.
- Price, subscription and offers are never written on the site (legal pages only).

## What it is

An iPhone app that puts a Bible verse on the Lock Screen, in one of two ways:

| | Wallpaper | Widget |
|---|---|---|
| What you see | The verse large, on a picture | A small verse under the clock, on your own picture |
| Needs | Apple's Shortcuts app (iOS 15: set by hand in Photos) | Adding a widget, no shortcut |
| New verse by itself | iOS 27: 6:00 every morning, once switched on | Daily, every 8 hours or every hour, with Auto-rotate verses on |

iPhone only, iOS 15.0 or later. Lock Screen widgets and the shortcut need iOS 16. No account and no login. App languages: 10.

## A new verse every day

- **Wallpaper, iOS 27:** off until the user switches it on. Settings, Wallpaper Settings, "A new verse each day", then "Switch on the daily time". In Shortcuts: Edit, the blue arrow by the time, Enabled. It runs at 6:00 and also while the iPhone is locked. Always say both limits: switched on once, and another Lock Screen that is showing is left alone. If another Lock Screen is showing, FaithWall changes nothing.
- **Wallpaper, iOS 16 to 26:** nothing changes by the clock. With "A new verse each day" on, the first tap on Update Wallpaper Now each day brings the next verse. Write no automation steps for these versions.
- **Widget:** Settings, Widget, Auto-rotate verses: Daily, 8 hours or Hourly.
- Without any of these the chosen verse stays until the user picks another.

## Verses and Bibles

- 34 translations in 14 languages, 16 of them English. 17 are inside the app, 17 download once when picked. On the phone they work offline. All have the 66 books, the two Catholic translations too.
- At the first set-up: five suggested verses, or "Browse the whole Bible" with Explore (book, chapter, verse), Search (reference or words) and Write. The verse is chosen before "big or small".
- Later: on Home, "Change your Bible verse" opens the page "Change your verse". From the top: a search field (reference or words) with the Bible version beside it, "Well-loved" (two verses), "How are you today?" (the four lists below, to pick one verse), "All books" and "Write my own" (text and reference are both needed).
- A tapped verse is shown on the person's own Lock Screen (widget way: in the widget), with "Text Style" (wallpaper way only) and "Edit Verse Text". "Make It Mine" keeps it. Closing the page keeps nothing.
- One verse at a time.
- Everyday list: 365 verses, one for each day of the year.
- "Your verses" (Settings, Bible): the list the next verses come from. When I'm anxious, Hope in a hard season, God is near, Strength. 30 verses each.
- Seasons: "A verse a day for 2027" and "40 days of Lent" (10 February to 28 March 2027). No Advent, Christmas or Easter list.

## Look

32 Faith Wallpapers, 12 gradients, any plain color, or a photo from the library (no camera button). 13 fonts, size 65 to 180 percent, color, shadow, alignment, text background. "Leave room for widgets" moves the verse.

Widgets: FaithWall Verse (Home Screen small and medium; Lock Screen rectangle and the line above the clock) and FaithWall Logo (Lock Screen rectangle).

## Set-up

- **First the choice "Your verse: big or small?":** Wallpaper (marked Recommended, button "Put it on my Lock Screen") or "Small verse under the clock" (widget). It can be changed later with Settings, Change Setup Mode. Nothing is erased: the verse and the look stay.
- **iOS 26 and 27:** Pick your look, Looks good. Add it, then Apple's Add Shortcut. Back with "FaithWall" at the top left. Put it on my Lock Screen, Allow on two questions. Stay until it is done, then swipe down to look. "Already have this shortcut": Cancel.
- **iOS 18:** the same, but the shortcut comes from an Apple link. For the widget, Customize asks which screen: Lock Screen, not Home Screen.
- **iOS 16 and 17:** same kind of shortcut. Keep it to that one sentence; nobody has walked through the screens yet.
- **iOS 15:** the app saves the picture to Photos and the user sets it from there. No step-by-step.
- Never write "tested on" for any version.
- The app shows every tap on a drawn iPhone.

## After the first set-up

A short look around in three steps, with "Skip": the verse on Home ("New verse? Tap here."), "Make it yours." (Settings: photo, font, colour; widget way: how often the widget changes) and help ("Something not right?").

## Home

- The button "Change your Bible verse" and the line under the verse.
- After a change of the look or the Bible that is not on the Lock Screen yet, a button "Put it on my Lock Screen" (wallpaper way). In Settings the same action is always called "Update Wallpaper Now".
- Someone with an older shortcut is offered the new one on Home ("Set it up" or "Not now, mine works fine"). The old one keeps working.

## Settings, in order

One page, no sub-pages for the look. Rows about the plan and codes are left out here on purpose. Wallpaper way:

1. **Wallpapers:** the pictures, then "Update Wallpaper Now".
2. **Text Style:** font, size, colour, shadow, alignment, text background.
3. **Wallpaper Settings:** "I use lock screen widgets", "A new verse each day", and on iOS 27 "Switch on the daily time".
4. **Widget:** "Auto-rotate verses", then "How often" (Daily, 8 hours, Hourly).
5. **Bible:** the translation and "Your verses".
6. **Language:** "App Language".
7. **Actions:** "Wallpaper not showing?", "Change Setup Mode", "Write a Review", "What's New", "Preview Onboarding" (shows the first pages again; the verse and settings stay).
8. **Help & Support:** "Send Feedback", "Help", "Copy my support ID", "Legal", "Share FaithWall".

Widget way: no Wallpapers, Text Style, Wallpaper Settings or "Wallpaper not showing?".

## Help

- Messages go to Karol, who built the app; up to five a day from inside the app.
- The line under the verse on Home: "On your Lock Screen" or "Not there? Fix it". Or Settings, "Wallpaper not showing?". The app tries again, names one cause and gives one button. Widget way: the same places open the widget steps instead.
- The causes: a shortcut that is missing or doubled, the Shortcuts app missing, "Don't Allow" was tapped, it stopped halfway, nothing came back, another Lock Screen in front, Photos not allowed (iOS 15). If nothing helps: the widget, or a message to Karol.
- Settings, Help: the check "Wallpaper not showing?" with "Open the setup guide", short answers to common questions, and "Email us".
- Words blurry while the iPhone rests (Always On display): Settings, Display & Brightness, Always On Display: Show Wallpaper on, Blur Wallpaper Photo off.
- Home Screen blurry: iOS 27 hold it, brush, Edit Wallpaper, Color. iOS 26 hold it, Edit, Edit Wallpaper, Color. iOS 16 to 18 hold the Lock Screen, Customize, Home Screen, Color.

## Never write

- That the wallpaper changes every hour, on every unlock, or every day without naming iOS 27 and the switch.
- That it works on iPad, Mac, Apple Watch or any phone other than the iPhone.
- That it has an audio Bible, reading plans, devotionals, notes, a prayer journal, a community or a button to share a verse.
- That verses or typed words are not collected, or "stay on your iPhone". Data questions are answered by the privacy policy only.
- "Never touches your other Lock Screens", "collects nothing", "completely anonymous".
- Set-up steps with Files, folders, several shortcuts or "Replace".
- That FaithWall sets a Home Screen picture, or changes iPhone settings.
