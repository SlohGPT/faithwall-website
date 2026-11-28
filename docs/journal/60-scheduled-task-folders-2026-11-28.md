# 60 — Scheduled task folders and modes (Vocabee, NoteWall), 2026-11-28

Session type: interactive, Saturday 11-28, about 11:29 to 11:45. Karol made every change himself in the Claude desktop app → Scheduled. The session read the settings, guided him and checked the result.

## What was asked

"Before 13:20 today, set the permission mode on the three Vocabee tasks (vocabee-seo-autopilot-local, vocabee-merge-bot, vocabee-seo-refresh)". Entry 58 left this as Karol's last Vocabee item. Then: "any other scheduled tasks I should edit?"

## What was found

- Claude can't set this. The scheduled-tasks tool has no permission-mode field, and changing the mode Claude runs with is Karol's call. The session gave him steps.
- **Correction to entry 58 and `vocabee-website` journal 05.** They said an unsaved mode would stop the first run at a tool prompt. That was wrong. `~/.claude/settings.json` sets `"defaultMode": "bypassPermissions"`, and a task with no saved mode inherits it. This repo's three tasks and QuranWall's three have no saved mode and run every day. The editor shows the inherited mode as a grey "Bypass permissions" chip.
- **The real fault was the start folder.** The app stores each task's folder and mode in `~/Library/Application Support/Claude/claude-code-sessions/<account>/<org>/scheduled-tasks.json` (`cwd`, `permissionMode`, `useWorktree`). Each of the three accounts on this Mac has its own file. In the signed-in account, the active tasks stood like this:
  - FaithWall ×3 in `faithwall-website-main`, QuranWall ×3 in `quranwall-website`, Synapsa ×9 in `medix-takeover`: correct.
  - **Vocabee ×3 in `faithwall-website-main`.** That's wrong. Those runs would load this repo's CLAUDE.md and memory instead of Vocabee's, and they would be listed under faithwall-website.
  - **NoteWall ×3 in `ASO`.** Also wrong: their prompts work in `website-notewall`, so every run loaded the ASO project's CLAUDE.md. They still worked because the prompts use absolute paths.

## What was changed (by Karol, in the app)

- Vocabee autopilot, merge gate and weekly review now start in `~/GITHUB REPOS/vocabee-website`. The autopilot also has Bypass permissions saved; the other two inherit it.
- NoteWall autopilot, merge gate and weekly review now start in `~/GITHUB REPOS/website-notewall`. Their mode was already bypass.
- Worktree is off on all six, and no schedule changed.

## How it was verified

The session re-read the signed-in account's `scheduled-tasks.json` after the saves. All six tasks are enabled, with the new `cwd` and `useWorktree` false. Modes are as listed above. No run has started in the new folders yet: Vocabee's first is 13:20 today, NoteWall's next is 08:30 tomorrow.

## Docs

`vocabee-website` journal 06 has the Vocabee side; its `TODO-KAROL.md` line was deleted.

## Still open

- The two other Claude accounts on this Mac still carry Vocabee copies that start in `faithwall-website-main`, and NoteWall copies that start in `ASO`. Fix them only if Karol switches to one of those accounts.
- Check that the first Vocabee run (13:20) and the next NoteWall run (11-29 08:30) work from their new folders.

## Update, 15:15: the other accounts synced, and the session handed over

- **Correction to "Still open" above.** The app synced the folder changes to the two other accounts on this Mac. At 15:13 all three accounts' `scheduled-tasks.json` files had Vocabee ×3 in `vocabee-website` and NoteWall ×3 in `website-notewall`, with the same modes. Nothing is left to fix in the other accounts.
- Karol is moving to his other Claude account and continues there. The transcript was exported to `~/Downloads/session-export-1795875315102.zip`, which is not in any repo.
- **Handed over: the first-run check of the Vocabee pipeline**, due from 15:00 and read-only. It has three parts:
  1. In the task history, see whether `vocabee-seo-autopilot-local` (13:20) and `vocabee-merge-bot` (14:30) succeeded, and read their summaries.
  2. Look for a new entry in `vocabee-website/seo-log/`. The gate writes one only when it merged, quarantined, redeployed or hit DEPLOY BLOCKED.
  3. Check whether `curl -s https://getvocabee.com/build.txt` equals `git rev-parse origin/main`.
- At 15:15, `vocabee-website` origin/main was still at this session's `17abe07`, so the gate had pushed nothing. That is normal on a day with nothing due, and wrong if the autopilot pushed a branch. Step 1 tells which.
- **Correction, 15:18: the last line above is wrong, and the check is done here, not handed over.** The Vocabee gate had already merged and deployed. The session misread a level `git status`, because the gate moves the local checkout too. The first day worked: the autopilot wrote p4 (`525ff6c`), and the gate merged it (`df9a831`), deployed it and wrote `seo-log/01`. `build.txt` = `df9a831`, and the new post answers 200. Details are in `vocabee-website` journal 06. Nothing is left to hand over except Karol's optional gloss question in that seo-log entry.

## Update, 18:30: the tasks on Karol's other account (read-only check)

Karol's first account (karchi, `e6f3f6c5…`) used up its weekly limit, and he moved to the account that now runs the desktop app (`6f77f507…`, Ultra). A session started from his new session asked: which FaithWall and Vocabee SEO tasks exist and are enabled on this account, which exist only on the old one, and will tomorrow's runs fire. Nothing was created, enabled, disabled or edited.

**What was read:** the scheduled-tasks tool (it shows the signed-in account), all three accounts' `scheduled-tasks.json` (read with python), the run history of each task, the cloud routines (`RemoteTrigger list`, read-only) and this account's plan usage.

**What was found:**

| Task | On this account | Folder | Next run |
|---|---|---|---|
| FaithWall autopilot, local (`faithwall-seo-autopilot-local`) | enabled | faithwall-website-main | Sun 11-29 08:08 |
| FaithWall merge gate (`faithwall-merge-bot-work`) | enabled | faithwall-website-main | Sun 11-29 10:12 |
| FaithWall weekly refresh (`faithwall-seo-refresh`) | enabled | faithwall-website-main | Mon 11-30 09:06 |
| FaithWall cloud autopilot (`faithwall-seo-autopilot`, routine `trig_012PjEgYKAiT9BXL34grCqHQ`) | enabled, belongs to this account | cloud clone | Sun 11-29 06:33 |
| Vocabee autopilot (`vocabee-seo-autopilot-local`) | enabled, bypass saved | vocabee-website | Sun 11-29 13:20 |
| Vocabee merge gate (`vocabee-merge-bot`) | enabled | vocabee-website | Sun 11-29 14:30 |
| Vocabee weekly review (`vocabee-seo-refresh`) | enabled | vocabee-website | Mon 11-30 16:09 |

- **No FaithWall or Vocabee task exists only on the old account.** The old account holds the same six local tasks. Its FaithWall copies carry a `-2` suffix, and their `SKILL.md` files differ from this account's only in that name. Cron, folder, mode and worktree match on all six. The only task the old account has that this one lacks is `zk-first-sms-run-check`, which is disabled and outside this work.
- The cloud FaithWall autopilot was always on this account (created by `6f77f507…`), and it ran every morning through 11-28 05:34 UTC. The karchi limit doesn't touch it.
- The app copies `lastRunAt` into every account's file, so this account already counts today's 13:20 and 14:30 Vocabee runs as done and will not repeat them tonight. No task shows a run waiting.
- Run history per account: the FaithWall local tasks last ran on this account on 11-24 and on karchi from 11-25. **The Vocabee tasks have never run on this account** (they were made on karchi on 11-27 and synced here). Tomorrow's 13:20 is their first run here.
- This account's weekly usage is at 0 % and resets on 12-05, so it can carry the runs.

**Will tomorrow's runs fire:** yes, with three conditions. The desktop app must stay signed in to this account, it must be open, and the Mac must be awake. A run only proves it; none has run here since the switch. If the app is switched back to karchi before that account's weekly reset, the local runs would start there and stop at their first reply, as on 11-27 (memory `autopilot-usage-limit-death`).

**Still open:** Karol decides whether he wants tomorrow's first runs on this account checked (FaithWall after 10:30, Vocabee after 14:45), or leaves it to the gates' own logs.

**18:45, re-checked when Karol asked "so everything ran in vocabee and everything is successful?"** Yes for today. On karchi, the 13:20 autopilot session (13:20–13:26) and the 14:30 gate session (14:30–14:33) each finished their one turn in `vocabee-website`, with no error and no limit message. In the repo, p4 is `525ff6c` (Vocabee Bot), the merge is `df9a831` and `seo-log/01` is `419b984`. Live, `build.txt` = `df9a831`, and the post answers 200. Main is ahead of the live build only by docs and seo-log, and no `claude/*` branch is left unmerged. The weekly review hasn't run yet; its first run is Mon 11-30 16:09.

**18:50, session closed.** Karol closed it without asking for a check of tomorrow's first runs on this account, so no check is scheduled. The next gate logs (FaithWall 11-29 ~10:12, Vocabee 11-29 ~14:30) will show whether they fired.
