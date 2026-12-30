# Working on Holdout

Read `NOTES.md` before changing anything: it says what each file holds, which rules matter and why, and what's untested. `PLAYSTORE.md` is for the Android release only.

## Starting a new chat

- Work on `main`. Everything is there, and nothing half-finished is kept anywhere else.
- Run `npm i peer` once, for the three tests that play together. `node_modules` is ignored, so it can't be committed. Playwright and Chromium are already in Claude's cloud machine.
- `./check.sh uitest worldtest` runs only the tests you name, in under a minute or two. Run all 27 before pushing, in the background, as it takes about 7 minutes. Run nothing else meanwhile: `richtest`, `fighttest` and `mptest` count real seconds.
- Look at a picture of anything you change on screen. Tests don't see ugly.
- All the numbered files share one scope, so every name must be new. Search first. The build stops on two functions with the same name, but not on clashing CSS classes.
- `Known gaps` and `Waiting on the owner` in `NOTES.md` say what's open.
- Read only the parts of files you need. Lines are very long, so cut them when searching.

## How we work

- When a change is finished and `./check.sh` passes, commit and push to `main`. No pull request. The live site updates about a minute later, so check that it matches `index.html`.
- Edit the source files, never `index.html` or `Holdout rough draft.html`. `python3 build.py` makes both.
- Keep `NOTES.md` and the in-game guide (`HELP` in `5ui.js`) true in the same change.
- New rules get a check in the matching test. Old saves must still load.
- Make the smallest change that does the whole job. The code is dense on purpose, so match it.
- After changing anything that affects difficulty, play 16 or more evening camps each way with `testplayer.js`, and say honestly what happened. Lost games finish first, so wait for all of them. Aim for about half won.
- Never commit the Android signing key, or anyone's name or email address.

## What the owner wants

- Work together more than compete. Every night should grow the camp, but survivors stay a nice surprise.
- Zombies should be frightening. Don't make them easier without asking.
- Cute, blocky models in a dark world with hard choices.
- Screens are visual, tidy and consistent, with little text. The home screen never scrolls, and nor do menus on a computer. Tapping a building or a person opens a ring.
- Text in the game and in replies is plain British English. No exclamation marks on attack messages.
- Ask about design choices that could go more than one way.
- No iPhone version. Ads and a paid supporter pack are put off for now.
