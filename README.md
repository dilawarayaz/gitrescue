# GitRescue — Interactive Git Command Builder & Undo Guide

**Live demo:** https://gitrescue-dilawars-projects-825d5766.vercel.app/

"I committed to the wrong branch…" — GitRescue turns Git panic into a plan. Pick your situation from 26 rescue scenarios and get the exact commands to fix it, with a plain-English explanation and a danger rating (Safe / Caution / Destructive) so you know what you're about to do before you run it.

## Features

- **26 scenarios** across Undo, Branches, Stash & Save, History, Remote and Recovery — undo commits (soft/mixed/revert), discard or unstage files, amend messages, add forgotten files, stash & pop, cherry-pick, interactive rebase, bisect, safe force-push (`--force-with-lease`), fork sync, reflog recovery of deleted branches, aborting merges, blame, and more
- **Personalised commands** — enter your branch name, file path, commit hash, remote or message and the commands update live
- **Danger ratings + warnings** on every scenario, so destructive operations are never a surprise
- **Step-by-step explanations** in plain English
- **Search + category filters**, favourites saved in localStorage
- **Copy commands** or download them as a `.sh` script
- 100% client-side — nothing is uploaded, no sign-up, no API keys

## Tech stack

- Next.js 14 (App Router) + React 18
- TypeScript
- Tailwind CSS
- Deployed on Vercel

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Author

Built by [Dilawar Ayaz](https://github.com/dilawarayaz) as part of a daily build-in-public portfolio series.
