# 117. The believers line without a pill, with a plus (2026-12-29)

## What Karol asked
"The pill at the top with how many believers, design it in FaithWall and QuranWall as well somehow better. Focus on it
from the designer's perspective. And I would use the number plus, because every single day people increase."

## Decided
Four versions were drawn on both sites (no pill, faces over a slim pill, glass pill, between two rules). Chosen: no
pill. The floating bar is already a pill; a second one right below it is one too many, and nothing should look tappable.

## Built (branch `site/believers-line`)
- Hero: three 24 px faces (7 px overlap, 2 px ring in the ground colour), 10 px, then the number in white semibold and
  the word in white 56 %, 15 px, tabular figures, in a 36 px row. Same on desktop, left with the text. No border or
  fill. The 24 px limit is the files: the face originals are only 100 x 67.
- "6,437+ believers" in ten languages, on the final card too. With the plus Russian takes the plural after every
  number, so the second form (`usedByOne`, entry 116) is gone.
- Lint: the home pages must show the number with its plus; "N+ believers" may be the floor or the exact number.

## Verified
All gates (facts 0 FAIL 6 WARN, page checks 0 FAIL 24 WARN, self-test 303, 0 failed). Rendered in WebKit at 320, 390,
1024 and 1280: word on ground 6.46:1, no sideways scroll; at 390, 16 px from the logo to the faces and 23 px to the
title. The ten prerendered home pages show the line twice each.

## Open
- Not pushed by this session. QuranWall and NoteWall take the same values from the session's PILL note.
