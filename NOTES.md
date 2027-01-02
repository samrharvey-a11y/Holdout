# Holdout

Survival, tower defence and farming with zombies. One HTML file, no installs to play. Still placeholder blocks.

## Build and test

- `python3 build.py` joins the source files into `Holdout rough draft.html`, and a copy called `index.html` for GitHub Pages. Edit the sources, never the built file.
- `npm i playwright` once, then `node testplayer.js 2 14` plays 2 games up to day 14 and prints a line for each day. After those come the way to play (`camp`, `rival`, `trek`, a chapter from 1 to 8, or a daily rule such as `nowall`), with `:0`, `:1` or `:2` for the length, and the most minutes to run: `node testplayer.js 4 30 trek:2 2`. The last line of each game, starting with `@`, says when each new thing arrived and what everything was waiting for. The scripts expect Chrome at `/usr/bin/google-chrome`, so change `executablePath` for your computer.
- `./check.sh` builds and runs every test, or only the ones you name. Each script exits with an error if a check fails. `node touch.js` checks touch building, walls and saving. `node scene2.js` checks hauling, winter, nests and winning. `npm i peer`, then `node mptest.js` plays four players and more in separate browsers. `node uitest.js` checks the rings, icons, refunds and god mode. `node camptest.js` checks routes, foremen, scouts, mines, carts, huts, outposts, hardcore, daily use, sounds and tapping the ground. `node worldtest.js` checks maps, difficulty, bosses, roles, mood, weather, requests and survivor gear. `node learntest.js` plays the whole tutorial. `node rulestest.js` checks towers, repairs, rebuilding, blasts, getting up, squads, raids, the bell and trading. `node savetest.js` fails if saving, retrying, removing buildings, carts or the wipe warning breaks.

- `node militarytest.js` checks the military page, scout labels, healing with food, leftover raiders, spikes, fuel, crops and carts.
- `node hometest.js` checks the home screen, that no page of it ever scrolls at ten screen sizes, backups and the app's saves, using a stand-in for the phone's storage.

## The Android app

- The app is this same game in a wrapper called Capacitor. `app/make.sh` makes the Android project in `app/android`. That folder is thrown away each time, so change the script and not the folder.
- GitHub builds it after every push that changes the game: Actions, then Android app, then the newest run, then `holdout-test` under Artifacts. It also opens the app on a pretend phone (`app/tryit.sh`) and keeps pictures.
- It's a test build, signed with a throwaway key. GitHub drops the key if there's no build for a week. The next build then won't install over the old one, so make a backup, remove the old app, and install again. Google Play needs a real signing key: `PLAYSTORE.md` has the steps. Never put that key in this repo.
- `store/` holds the Google Play pictures, drawn from the real game by `store/pictures.js`. `privacy.html` is the privacy policy. If the game ever sends anything new off the device, change that page and the Data safety answers first.
- The app's id is `game.holdout.camp`. It can be changed freely until the first upload to Google Play, and never after that.
- Players need the same version to play together, app or web.

## Files

| File | What's in it |
|---|---|
| `1data.js` | All the numbers: costs, jobs, weapons, tech, traits, enemies. Start here for balance |
| `2mesh.js` | 3D shapes. Each object is baked into one mesh to keep draw calls low. `ARM` and `TOOL.bow2` to `bow6` are how each level of your armour and bow looks. Survivors always carry the plain `bow`. `slingOn()` hangs yours on your back when you aren't shooting or carrying a bag |
| `2rich.js` | High quality mode: textures, glow, grass, water, smoke, footprints. All made in code |
| `3world.js` | Map, fog of war, pathfinding, zones, saving |
| `4sim.js` | Rules: building, jobs, enemies, combat, dawn and dusk |
| `4story.js` | Ways to play, rescue, dawn choices, friendships, noise, the fallen, the dog, Migration, the horde player |
| `4tour.js` | The campaign: its chapters (`CH`), choices, and who carries on |
| `1solo.js` | Solo world: machines, ages, weapon parts and what they cost. Start here for its balance |
| `4strike.js` | Fighting by hand: swinging, dodging, and zombies rearing back before they hit |
| `4solo.js` | Solo world: the land, belts, machines, attacks, losing, crafting, and what the machines look like |
| `4solocoast.js` | Solo world: the sea, the ships and the drowned |
| `4solocure.js` | Solo world: the cure machine, its five nights, the volunteers and the ending |
| `4solodiary.js` | Solo world: a line a day about how it went, for backup files |
| `5world.js` | Solo world: its rings, screens and prompts |
| `4rival.js` | The camp next door, run by the computer or by a friend's linked game |
| `4saga.js` | The campaign's story: scenes, what's remembered, and the endings |
| `5wide.js` | Screens for the campaign and the camp next door |
| `5zoo.js` | The bestiary (`LORE`) and achievements (`FEATS`) |
| `5view.js` | What's wrong, the evening report, packing, the map and its ground colours, pings, the horde player's buttons |
| `5ui.js` | Panels, tap rings, the build panel, the tutorial, god mode, touch and keyboard |
| `icons/` | One picture per icon. Swap a file for your own SVG, PNG, WebP or JPG with the same name (`wood.svg` or `wood.png`, not both), then build |
| `sounds/` | `chop1.mp3` and `chop2.mp3` take turns as `snd('chop')`. Files starting `bg-` loop in the background. `CREDITS.md` lists where each came from (all CC0) |
| `6draw.js` | Animations, health bars, map, weather, main loop |
| `8front.js` | The home screen, made of the game's own models in a small scene of its own |
| `8home.js` | The home screen's layout and settings (its pages are `PAGE` in `5ui.js`), and the pixel art version. Players swap between them in Settings. To make pixel art the default, set `px:true` in `opts` in `3world.js` |
| `8keep.js` | Backups, saving to a file in the app, Android's back button |
| `app/` | The Android app. `icon.png` is the app's icon, drawn by `icon.js`. `icon-small.png` is the web page's, and `icon-pixel.png` is the pixel art one, kept in case |
| `page.html` | Page and styles |
| `7net.js` | Playing with friends |
| `three.min.js` | three.js r128 |
| `peerjs.min.js` | PeerJS 1.5.5, connects players |

## Rules worth keeping

- Working day and night is for emergencies. `p.tir` counts nights in a row with both shifts really worked, and `T.tired` is how fast they then work (100%, 80%, 40%, 25%). One night is worth about a quarter of a day, two in a row lose a little, three lose over a day. After `T.strike` of those they refuse the night (`strike()`, at dusk), and after `T.quit` refusals they leave at dawn (`restUp()`), one a morning at most. Each night off takes one off the count. Night owls are exempt, and Masters forgives one night. If the length of day or night changes, run `shifttest.js`: it works out the gain and loss.
- No button gives anyone two jobs by surprise: `suggest()` and the presets put up to two in five on nights. Fill tonight (`cover()`) and All hands do, for one night only: `p.one` is the night job each goes back to at dawn.
- The mayor (`mayStep()`) makes one decision every `MAYOR.every` seconds, by day. Jobs come first, then buildings at `MAYOR.cost` times the price, unless `gs.nb` is set. If the player changes jobs, `gs.mh` makes them leave jobs alone until tomorrow. Research, upgrades, walls and drop-offs stay with the player.
- One person to a stand, one farmer to a plot.
- Walls and gates can be made of anything you know (`WALLS`), picked in the placing bar (`wallM`, each player's own). `b.mt` is the material, kept in saves and `ruins`, and is only set for a cheaper pick, which then never changes. Without it a wall is the best you know, so it still gets better for free when you learn more. Use `bCost()` for what one cost, never `B.wall.c`. Ready-made outposts always use the best.
- Walls block everyone. Gates let your people through and are weaker.
- Resources are one shared pool. Wild drop-offs are the exception: they hold their own stock until carted home, but defences within 7 squares can spend it. Removing one leaves its stock in a pile.
- Raiders on wild buildings are extra. They never reduce the attack on the camp, and they stay until cleared.
- Removing pays back everything while a building is going up and half once it's built, less any damage. Wild buildings pay back into the nearest drop-off.
- Buildings finish by themselves, and three times faster with help. Until then they take `T.frail` times the damage. A full repair uses up `T.repair` of what the building was made from, upgrades included, at `mendR()` health a second: about a second for any wall. It has to stay well under what a fallen wall costs to replace (two thirds, after picking up the heap), or repairing isn't worth the time. It was 70% at a fixed 26 a second, so letting walls fall was quicker and no dearer. Builders mend everything, the fire included, and rebuild whatever is on `ruins`: drop-offs, then gates, then the rest.
- Raiders don't leave at dawn, and `toSpawn` keeps sending the ones who hadn't set out yet (saved as `ts`). Guards of an unfetched crate only go at dusk when nobody is within 18 squares. Half of them (`soft`) go for buildings that no manned stand, soldier or player is near. Night gunners and soldiers stay on until they're gone, and the game doesn't save by itself during a day raid, so a retry never starts from a lost position. `routF()` sets `rout` when they outnumber the defenders near the fire: then they ignore everything else and go for it. By day, anything but a wolf that stands within 4 squares of the camp's edge attacks it.
- Soldiers are the `patrol` job in the code, which is its old name, so old saves load. There are three squads (`SQUAD`), each on patrol, guard, follow or attack. The bell overrides them all, and halves work the next day.
- Each trade costs `T.glut` more every time it's used, and drops back one step each morning.
- `BT` in `1data.js` says which tech shows on which building's ring. The last item of each `TREE` row is its picture.
- A route (`flow` and friends) remembers the wall costs it was made with, in `.sc`. Always read costs from there: mixing an old route with new costs leaves zombies pacing.
- Anyone who falls in a raid has `T.raidDown` seconds, and `T.downTime` otherwise. First aid doubles both. In hardcore (`hc`) they die at once.
- Up to three people work at a hut, smelter, infirmary or mine (`roomIn`, `spotAt`). `rs` is a list with one entry per tech being researched, one for each hut.
- Drop-offs have no levels. `depCap()` comes from the Bigger stores and Warehouses techs, for all of them.
- A foreman runs one drop-off (`b.fm`), for up to 5 gatherers, and packs it up once it's dry and empty. It needs a cart shed and a transporter. `b.fm` is 2 when the player sent them there, and then the drop-off is never removed. `b.hl` is how many transporters empty this one first (`runOf`). `sendJob()` sets both, and gives the job to someone free if nobody has it.
- One person joins each dawn, two with a radio, if there's a bed and food. `T.more` is the chance, 1 in 4, of one extra as a surprise when there's a spare bed and another breakfast put by. The screens don't hint at it, and it's never more than one, so the radio keeps its worth.
- The Economy button shows people and places, such as 3/5. Places are beds or what the campfire supports, whichever is less. It turns orange when nobody can join tomorrow, and the dusk report, the list of problems and the dawn message say why (`noJoin`, `joinFix`).
- Rich seams run out for good in the other modes. In solo, wood, stone, ore, oil and copper seams run dry for the day and partly fill up again each dawn. A dry one shrinks to a stump (`dugOut`), and the dawn refill never takes away from a seam that holds more than 90. A tree feller replants its own trees. Scouts find new ones, and a shaft mine, only on a quarry, never runs out.
- `SHEDUP` says what a cart shed can become: wagons, then horse carts (food) or motor trucks (fuel). Horses never take food people need for the next meal. In three minutes from a drop-off 26 squares out, wagons bring home about 1,950, horse carts 6,900 and trucks 9,800. Trucks also burn fuel, which is harder to get than food, and add 3 noise.
- Unallocated means no job on either shift. Resting means a job on the other one. `freeTxt()` words both.
- A Choker (`choke`) slows everyone within `CLOUD.r` to `CLOUD.k` of their speed, work, shooting and damage. `lungs()` is that share: use it for anything new that people do at a speed. Stands shoot them first. With them added, 13 of 16 simulated evening camps were won, against 15 before.
- Things tipped out of a bag are a pile with `bg` set. They go back in a bag, never straight to the stores, or tipping would be a free delivery.
- Anything that takes time gets a bar from `workAt()`, all the same size.
- `opts.keys` is which key starts each building, by its name in `B`, or `plan:` and its name in `PLAN`. `TAKEN` lists letters the game uses. `bindKey()` sets one, from the Build keys page or with Ctrl over the build panel. Browsers keep Ctrl+N, T and W for themselves, so N has to be set on the page.
- Economy has two tabs, `view.ec`: the jobs, and `sources1()` for every place that never runs out, which sets `b.post` through `CMD.post`. `gs.pre` holds the player's three presets as numbers for each job, never names, so they still work after someone dies. `node economytest.js` checks it, and also carts, spikes, power, belts, map sizes and moving the fire.
- Medium and large maps only add places past 38 squares, and seams there hold more (150, then 240). There are no extra nests, as those decide how big attacks are.
- `node asktest.js` checks all of these, the guide, and that no page scrolls sideways.
- Stands with `ammo` in `W` use 1 scrap for that many shots, and fire at half speed without it.
- `raidPlan()` is tonight's attack. It gives the same answer all day, so scouts can report it. Keep randomness out of it.
- Ready-made outposts are in `PLAN`, and `planAt()` works out where each piece goes.
- `use` holds what came in and went out, today and yesterday. `tally()` works it out from changes to `res`, so nothing else has to report to it.
- Maps are in `LAND`. `wat` holds the water (1) and the planks across it (2), and old walls are nature of the kind `ruin`. `hard(i)` says what nothing can walk through, and `dry(x,z)` finds the nearest square that something can stand on, so use it for anything new that appears on the map.
- `opts` is what this device remembers: the difficulty and map for the next new camp, and whether solo prompts show. `lev` and `land` belong to the camp being played.
- Bosses take turns in the order of `BOSS`, every fifth night, and a second joins in after day 20.
- Mood (`p.mo`) runs from 0 to 100, and 50 is normal speed. `moods(p)` lists what changes it each morning, for both the rules and the screen.
- Tomorrow's weather is `nwx`, picked a day ahead so players can prepare.
- Only one request (`quest`) runs at a time. It is plain data, so it saves and reaches friends as it is.
- God mode (Menu) never saves, so the real camp is safe. It can also send any enemy, add survivors, unlock tech and reveal the map.
- Up to four players: the host's device runs the game and saves it, a guest's only draws it. Anything a guest can change must go through `CMD` in `7net.js`, and any new field they need to see must be in `KEYS`. Both need the same build. Night attacks grow by `T.friend` for each extra player. `PCOL` in `1data.js` sets the colours and how many can play.
- Crops only grow while worked.
- Clearing all three nests wins, then endless.
- Hidden crates (`hid`) hold double, because crates are a big share of a camp's income: hiding them without that cost most camps the game. Simulated evening camps are the measure: about half won before zombies were made more dangerous.
- Nests are meant to be a fight for your life early on. Their numbers are `NEST` in `1data.js`: guards are never weaker than night `NEST.lv`, hit less hard from day 20 (`late`), hurting one at the nest wakes them all, it keeps calling more, sends a wave at each quarter of health (a Giant at half), and heals once you've left. The campaign chapter that asks for two has smaller ones (`nest:` in `CH`, read by `nestK()`). `crowd` makes a nest tougher for each extra player beside it. `node nestbot.js [camp|solo] [tries] [file] [players]` sends skilled players at one on eight different days. Run it after changing `NEST` or the weapons.
- Guns of every kind but dart towers hit a nest (`nestIn`, `hitNest`) for `NEST.gun` of their damage, only with no zombie in range and while `q.on`: a player or an attacking squad within 8 squares. Without that last rule guns could clear one with nobody in danger, as a nest only fights back while someone's there. Dens aren't shot.
- Bloaters work like Minecraft's creepers, at the owner's request. They go for people within `BURST.hunt` squares, stop beside a person or any building within `BURST.wall` (not only one in their way, and never a trap, belt or cage), and hiss and flash for `fuse` seconds before `burst()`. Getting `calm` squares away or stunning one starts it again (`fuse()`). Killed by anything before that, there's no blast. They do no damage by touch. When one bursts: near walls go, further walls lose half, other buildings lose 70%. The fire, the bridge and the cure machine only lose 100 health.
- A gate faces along whatever is beside it (`faceG()`), whichever was built first. Fallen ones keep their facing in `ruins`, and builders put gates back before walls. Tapping a wall offers a gate (`toGate()`).
- Wolves bite once, dash off (`z.away`, set in `winding()`), then come round again. A cleared den fills again from `DEN.days` later (`denBack()`), unless something is built beside it.
- Under the Gatherer slider, `gathers()` sets how many stick to each resource (`CMD.gather`). The rest are balanced, which is `focus` 'auto'.
- A drop-off outside camp can have a builder posted to it (`post`, the same field stands use for gunners). `based(p)` says which builder has which.
- `floTick()` keeps the last minute of what came in and went out, for the arrow beside the resources (`opts.rate`).
- `WELL` lists the buildings that never run dry: the shaft mine and the stone pit on a quarry, and the forester's lodge in an old grove. The still (`brewOK`) makes fuel from spare food, at the rate in `T.still`: one crafter makes about 22 fuel a day from 132 food, 48 with Forgers. It was 45 and 98 until December 2026. `burn` in `W` is shots for each fuel in a cannon or gatling gun, and without fuel they fire at half speed.
- `STUDY` sets how quick and cheap all research is. Costs held simulated camps up more than time did, so change both together. `study()` is the bonus for extra huts.
- `TREE` rows: seven techs, then an eighth beside the fourth if there is one, then a pair (last item 1), then what each half leads to (last item 2). A pair opens after the first three techs and picking one shuts the other for good (`twin`, `lost1`). It never starts on a double tap.
- Food outside solo: `growth()` is today's crop speed, `cold1()` is when people eat a quarter more, and food above `keeps()` spoils each dawn. Without spoiling, camps sat on hundreds of food and it stopped mattering.
- Buildings that touch only at a corner are a closed wall: `clearLine()` checks both diagonals, and `solid()` blocks the corner. `dry()` keeps anything that turns up at least 4 squares from a building.
- Stands shoot Bloaters before anything else in range.
- People by the fire sit where `seatOf()` says, never on a building.
- Look: low-poly blocks, dark olive panels, orange accent.

- `gs` holds everything about the way this camp is played (mode, length, last night, the dead, this morning's choice, Migration and horde state). It saves and reaches friends whole. Each mode has its own save.
- On a big screen (`roomy()`, 1000x560 and up) no page scrolls. Tech, Equipment, Economy, Learn and How to play have their own wide layouts (`OWN`), and `fit()` puts any other page in two or three columns, then shrinks it a little if it still doesn't fit. The jobs panel at the side is `drawJobs()`, and it shares its sliders with People (`slides()`). `node pctest.js` checks every page at three sizes with a full camp.
- `node modetest.js` checks all of `4story.js` and `5view.js`.
- `wrongs()` is the one list of problems, for both the What's wrong button and the evening report.
- Healing in an infirmary bed, resting, or by the fire takes 1 food for every `T.heal` health, through `meal()`. With no food it goes at `T.slow` of the speed. Medics and roles heal for free.
- The Military page (`VIEWS.squads`) has Orders and Stands. `PATH` says where each weapon sits in the picture, and every upgrade there goes through the same `cmd('ring', …)` as tapping the stand.
- Every ending shows a score, from `worth()` in `4story.js`, multiplied by the difficulty. The best for each way to play is in `opts.hi`. God mode and a friend's screen never set one.
- Greenhouse frames and Hardy crops together make crops ignore the weather and grow 25% faster.
- The report, the dusk message and the raid route only give numbers and directions when `know()` does: a scout was outside the camp that day, or the neighbours warned you. The dog only says that something is coming. Solo has no scouts, so it still gets told.
- After day 1 the daily crate or lost person is hidden (`event.hid`) until a scout's first find of the day, or until you walk within 7 squares. Only a scout's find, or a request from your people, gets a label and a dot on the map (`event.sc`). Scouts run from zombies but fight wolves, hitting three times as hard as a soldier starts out.
- `noise()` makes attacks 8% smaller in a quiet camp and up to 80% bigger in a loud one, in every mode but solo. Learning the big machines counts too (`TNOISE`), as well as building them.
- Hold a finger or the mouse on a tree or rock in a fight and you walk to it and gather, ignoring enemies (`P.dg`, `digDo`, and `holdDig` on the player's own screen).
- `walled()` finds a finished ring of walls with a drop-off inside, where anything can be built. `JOBAT` gives each building its job: `sendTo()` is the one tap that posts someone there, and `postOf()` works out who, each step.
- A chapter is one row in `CH`: `h` is how hard its first night is, `goal()` says whether it's won and how it's going, and `start()` adds anything special to the map. `gs.cp` is what you arrived with, so a chapter can be started again. `moveTo()` swaps the map, for Migration too.
- The story is `SCENE` in `4saga.js`. Each scene has a chapter and day, or is played by an event. `gs.fl` remembers what matters later and `did()` asks about it. The choice that costs nothing goes last, because that's what happens if nobody answers. `gs.cp` keeps a copy of all of it, so starting a chapter again undoes it.
- Nothing in the game has a bar behind it. Side buttons are round (`.rb`) and set with `chip(id, icon, words, badge, rim)`; empty words hide the button. The words are only seen by screen readers and on mouse hover, so a tap must open something that explains itself.
- `feats()` runs a few times a second on each player's own screen. Kills by kind are counted for the camp in `gs.zk`, and what's new is added to `opts.zoo`, so the bestiary and achievements (`opts.feat`) belong to the device, like best scores. Backups don't hold them. God mode, the tutorial and playing as the horde don't count. A new kind in `ZK` needs a line in `LORE` and an icon.
- `ROWS` lists what you can drag.
- High quality (`hq`) only changes looks, never `rand`, so friends can each pick their own. It's off on phones at first, and turns itself off if frames stay slow. Its shader code sits inside `#ifdef HQ`, so it costs nothing when off. `stuff()` guesses what a part is made of from its colour.
- Buildings look battered below two thirds and one third of their health (`wear`). Hats are in `HAT`, one for each job.
- `node richtest.js` checks the models and High quality.
- The neighbours live in `gs.r`. Everything you can do to them is in `CMDR`, and `rNo()` says why not. When a friend runs them (`live`), each game runs by itself and the two hosts send each other the messages in `FAR`. Whoever is being robbed decides whether it worked. Offers are taken from your stores at once, and come back if refused or the link drops.
- `node widetest.js` checks the campaign and the neighbours. `npm i peer`, then `node linktest.js` links two full games. `node testplayer.js 2 12 5` plays campaign chapter 5, and `rival` instead of a number plays Rival camps.
- The daily uses `fixed(name,fn)`, which swaps `rand` for a seeded one. Anything that must match for everyone has to use `rnd` or `pickR` inside it.
- Old jobs (smith, researcher, engineer) turn into the new ones through `OLDJOB` when a save loads.
- A horde player can only send `horde`, `side` and `ping`. If nobody is left in the camp, they go back to it.
- The solo world is the mode `solo`, and `solo()` asks if you're in it. Its map is 240 squares across. Camp, Rival camps and the horde player's game can pick 80, 104 or 128 (`SIZE`, `gs.size`), and the rest are always 80, so `N` and `C` change: `setWorld()` remakes everything sized by them. Anything new sized by the map has to be remade there too.
- On the big map only nearby trees and rocks are in the scene (`natNear`), so `nat[i].g` can be null. The route zombies follow stops 75 squares out, and guards far from everyone stand still.
- The solo world has its own danger and food numbers in `SW` at the top of `1solo.js`, so changing them leaves the other modes alone. Spike traps are solid to zombies only there. Your side walks over them everywhere, and `b.sp` is the spikes, which drop for them.
- Building uses a panel along the bottom, in every mode: every building at once where there's room (`wideB()`), one kind at a time where there isn't. One tap builds. Holding, or pointing with a mouse, shows what it does. Rings are only for tapping buildings and people.
- `gs.w` holds the solo world's own facts. The hills are worked out from its two angles, so friends get the same land without sending it.
- A machine is one row in `MACH`. `inq` is what's loaded, `out` is what's made, `idle` is why it's waiting. A belt holds one thing (`it`), and `cn` counts arrivals so friends' screens can move things smoothly without being sent every step.
- To add an age, give its row in `AGES` a list and a `key` (the last thing learned in the age before) and take off `soon`.
- Power comes from anything in `POW` (windmills, then boilers). A machine with `burn` in `MACH` needs feeding, and one with `range` shoots.
- Generators, solar panels and pylons are in `GRID`, and `gridNow()` joins those within `LINK` squares of each other into grids. `load` in `MACH` is how many machines' worth of power something takes, `mend` is a drone's reach, and `chain` is how many zombies lightning jumps between.
- `SW.late`, `tough` and `swell` set how fast hordes grow once `hardS()` is past `late`. Armoured zombies (`plate`) take 12 off every hit.
- Fighting numbers are in `FT` in `4strike.js`, and are the same in every mode. Any zombie within reach of someone hurts them at once and every `every` seconds after (`touch()`, a `touch` share of its hit), except while it's stunned or they're dodging. Wolves don't. A zombie's `tell` is 1 rearing back, 2 about to slam, 3 stunned. The time it spends rearing back comes off its next wait, so survivors take the same damage as before, and `hurt` makes hits on players count for more, because players can dodge. A full swing does about as much to one enemy as the small hits you give up, whatever the weapon, so it pays off on groups and armour. Keep the stun shorter than a full swing takes, or a crowd never gets to hit back.
- `fightOn` (enemies within 9 squares) turns taps into fighting: hold still to charge, double tap to dodge, and no build ring from open ground. There are no fight buttons on purpose, because they crowded a phone. A skilled fighter with no base should hold about day 5, struggle at day 10 and lose from day 16. If that stops being true, fighting has started to replace building.
- The tutorial is `MODE.learn`, a camp that can't be lost, is never saved and isn't in the list of ways to play. Its steps are `TUT` in `5ui.js`: each says when it's done and what to point at, a place or a button. The day waits until the step called Night. Ordinary camps have no prompts, and solo has its own (`TUTS`).
- `blast()` hurts people only when given `dp`, which bloaters are and your own mortars and mines aren't. `back1()` gives `T.grace` seconds after getting up when you can't be hurt or hit anything. `scar()` leaves brown ground, on each screen, for two minutes.
- `newer()` gives an old solo world whatever was added since it was saved. The marsh was the first: it only goes where nobody has looked, and never near a building. Do the same for each new land. The snow is the far part of the hills, so it only recolours what an old world had there. The coast turns land into sea, so landmarks nobody has found are taken out first and anything seen stays dry. In `wat`, 1 is water, 2 is planks and 3 is a ship, which is solid.
- Samples in the frozen labs never grow back, so cages are the only steady supply. Until December 2026 every morning topped them up with the other rich seams, so nobody needed a cage. Zombies can't break a cage (`hurtB()`). So Spitters don't shoot at one. Zombies head for your machines and the fire (`flow`, which leaves cages out). An ordinary one whose path takes it within `pull` squares' walk of an empty cage turns off to it (`flowW` in solo). Until January 2027 an empty cage drew them from anywhere, like a machine, so a few cages led whole attacks astray. Brutes and the like never turn off, or they'd stand hitting it for ever. Guards are only caught more than `far` squares from their post, so a cage beside a nest doesn't empty it. A full one draws nothing. Serum costs food on purpose: feed yourself or make medicine.
- `node fighttest.js` checks swinging and dodging.
- `node solotest.js` checks the solo world, `node steamtest.js` its marsh and steam age, `node electrictest.js` its city, electric age, late hordes and build panel, and `node labtest.js` its snow, cold, lab age and cures. `node curetest.js` checks the cure machine and the ending, and `node coasttest.js` the coast. `npm i peer`, then `node sololink.js` checks a friend joining one.
- Buttons with `data-a="x:..."` are all handled by `xDo()`.

### Solo world, attacks

- Each stretch between hordes goes: small attacks that grow each day, the horde, one quiet night (`restN()`), then small attacks again. `rampS()` sizes the small ones, from `SW.ramp[0]` just after a horde to `ramp[1]` just before the next. Hordes are 4 to 7 nights apart and each is bigger than the last.
- Attacks are kept apart by `busyS()`: at least `SW.apart` seconds from one setting out to the next, up to twice that while the last is still being fought, and longer after a horde. Noise waits at 100 until then. Nothing comes on a horde day before dusk, or on any day so close to dusk that it would hold up the first night attack (`duskS()`): without that, two nights in three were empty. The second attack of a night sets out just before dawn, and is dropped if the first is still going. Before, two could come 24 seconds apart, with a noise attack on top.
- Each nest cleared takes 12% off every attack (`SW.nest`), and it adds up. It used to be 30% off, and only once all were cleared. In a camp each nest is 15 points off, and clearing the last one no longer puts attacks back up.
- `aimN()` settles each morning where tonight's attacks come from (`gs.w.an`, and `as` sides). With a Lookout, `lookS()` gives `SW.look` seconds' warning before the first attack of a night, a horde or a cure night, and `drawLook()` shows arrows (`gs.w.la`, `ls` sides) until they set off. Any other attack sets off that much later instead. The arrows used to be there all day. Camps have scouts for this, so the Lookout is only in solo.
- A bell rings when a building in camp is hit, in every mode, at most every 8 seconds (`almT` in `hurtB()`).

- Zombies set out from `farOff()`: at least 14 squares from everything built and everyone alive, however far the base reaches. Guards don't come back to a place, other than a nest or den, once a machine stands on it (`guards()`).
- Knocks go through `shoveZ()`, which stops at walls and sets `kb` for the stagger. The nudge that keeps zombies apart checks `wallAt()` too. `unstick()` steps a player out of anything they end up inside.
- A Screamer (`screams()`, numbers in `YELL`) stops within `YELL.see` (10) squares of a player, screams, sends everything wandering within 24 squares and calls two more, up to twice. The scream takes `YELL.time` seconds, long enough to run to it from where it sees you. It ignores buildings, at the owner's request, so one that reaches an empty base just attacks. Stunning it part way loses it that scream and it waits `wait` seconds (before, it started again at once), and solo guns shoot Screamers as early as Bloaters. The owner found them game ending without this. They only come in solo, from danger 7, about one to an attack. At one in 25 with four calls of three, `soloplayer.js` met twice as many zombies a day and lost twice as many buildings.
- On a cure night whoever is already attacking counts towards that night's horde, and `brew()` calls the rest. An ordinary attack used to cancel the horde, which is why some of those nights were quiet. `CURE.size` is that horde against an ordinary one.
- Pausing (`halted()`) is only for playing alone in solo. It stops `step()` but not building, learning or the camera, and saves every 15 seconds.

### Solo world, belts and power

- `drawWires()` colours live wires and runs sparks along them, and `sparkle()` puts a lamp on a post beside everything that needs power.

- Nothing is labelled in the solo world, places or zombies, so that exploring means something. `gs.at` is still kept there, and only the prompts use it, to say which way to go. The Search tag on a ship stays, as it says what you can do, not where.
- `b.fed` is the squares a power source is feeding, worked out in `tickMach()`. Everything on an electric grid shares one list, as the grid is pooled.
- `inReach()` is what a gathering machine works on. The machine and the rings you see while placing it (`pickM`) both use it, so they can't disagree.
- `outTo()` never puts something on a belt where it could get stuck (`jams()`): one that leads back to the same machine, or to a machine that doesn't want it. Before, a furnace beside its own incoming line put iron on it and stopped everything.
- A store on any of a machine's four sides takes what it makes (`intoStore`), but only what a belt leading away can't, so a store never robs a belt.
- You don't gather by hand what a powered, switched-on machine is working (`minded`), harvested farm plots included. Ore is the exception: a rock breaker mostly brings up stone, so reserving the ore cut off your iron. Holding on one in a fight still does.
- Orange balls (`puff`) mean something blew up, and nothing else. Lightning has its own streak (`bolt1`), and only wrecked buildings smoke, never walls.
- Nothing damages belts or crossings (`flatT`, in `hurtB`). Zombies step over them, spitters don't aim at them, and a gap in a wall for a belt is still a gap.
- If two belts run into one square, they take turns. `bendOf()` picks the corner piece from what feeds a belt, so nothing about corners is stored.
- A belt with `two` set splits: it takes turns between straight on, left and right (`handOn()` says where it may go). Its sides feed machines, stores and belts that lead away, never a line that's only passing.
- `rideOf()` is how belts carry people: the nearest belt going their way within `RIDE` squares, at a slant where the line turns.
- The campfire is at `HX,HZ`, not `C`. They're the same everywhere except a solo world where it's been moved (`moveFire`, kept in `gs.w.fx`). `C` is only for the land. `gs.w.back` counts the days each move takes off `hardS()`, and the price goes up with `gs.w.mv`: half price for the first move, full price for the second, then 2, 3, 4 times that.
- `tickMach()` pools power: everything in reach adds up, and the machines with the fewest sources pick first. Before that, one windmill had to run a machine alone.
- `4solodiary.js` keeps one line for each day of a solo world, in the save as `dy`, for working out why real camps fall. Ask the owner for a backup file (home screen, settings, Saves and privacy) and read `camps.solo.dy.l`. In a game with friends it's the host's file that has it. It isn't in `gs`, so friends aren't sent it, and it holds no names.
- A picture over each store shows its `pick` (`icImg()` in `6draw.js`), faded when there's nothing above what it keeps.
- There's no fuel in the solo world. `yld()` turns wreck yard stashes into scrap, the last kit level takes oil instead, and `load()` turns fuel in old saves into scrap.
- A store's `kp` is how much it holds back for building instead of sending it out. Prices take exactly what they say: planks standing in for wood was tried and taken out, as it hid the shortage and ate the planks that gears need.
- The dog finds scrap, stone and wood in the solo world. It used to bring about as much food as one person eats, so the starting food never ran out.

## Known gaps
- Played by `testplayer.js`, which is weaker than a person, in December 2026: Quick camps, all eight daily rules and the short Migration are nearly always won. Long haul camps ended around day 15 to 25, with little new after day 15 because wood had run out near the camp. Since then trees grow back just outside the camp and fallen buildings leave half their cost: over 24 games without and 32 with, camps lasted day 21 on average instead of 19, and grew by about two more people. Single batches of 8 games swing by 6 days, so play at least 16 each way before believing a difference. Why they fall: an attack's total health grows from about 2,100 on night 10 to 5,700 on night 20 and 12,900 on night 30, and a camp goes under when its crewed stands need about a minute to shoot that much, which is a whole night. Two things hold the stands back: spending wood on anything but upgrades, and gunners in bed. Without a medic, someone at 30% health was out for about 177 seconds in an infirmary and 160 sitting by the fire, and a day was 162 then (it's 192 now). `testplayer.js` now upgrades first when it's behind. So an infirmary now heals .8 a second (it was .35) and people leave it at 75% health (it was 92%). Over 20 games each way, that moved the usual last day from 25 to 34. In longer Migrations nothing new came in the last 5 to 7 days, because there was mostly no research hut after a move. Play as the horde needs a friend, so it wasn't tried.

- The solo world is an early version: all six planned lands and all six ages. `node soloplayer.js 2 34 1 -1 1.8` plays two whole games with no attacks until the cure, and `node soloplayer.js 3 45 1 1 4` plays three with normal attacks. It prints a line a day, then when everything was learned. Without attacks it reaches wind on day 3, steam on day 6 or 7, electric on day 10 to 12, the lab on day 13 to 15, the cure on day 21 to 23, and finishes on day 27 to 30. In December 2026 the owner found steam impossible to get past, alone or with a friend: overwhelmed, with no time or stone to rebuild. So each age adds 1 to the danger (it was 2), the night after a horde is quiet (`restN()`), the second attack each night starts on night 8 (it was 4), a rock breaker takes .8 seconds (it was 1.3), and each friend makes attacks 30% bigger (it was 50%). `soloplayer.js` played eight worlds each way to day 32 with the habits `wgb`: before, five reached electricity (day 17 to 31) and one the lab, with 38 things still broken each day and the fire out eight times. After, all eight reached electricity (day 13 to 19) and the lab (day 22 to 30), with 12 broken and the fire never out. Cutting zombies after day 8 by a further 5% or 10% made no clear difference, so it was left out. Nothing here has tried two players. Runs before that date used a player that guarded the fire for days while spitters stood out of reach, so they look worse than the game was. In solo a fallen building leaves half its cost on the ground: over eight worlds each way to day 45, all eight reached the lab with that and only two without, and the usual steam age went from about 11 days to 6. It had reached the cure once with attacks and never finished, until the changes of 31 December 2026 below. It fights worse than a person. The gap between worlds is huge, so a change to the balance needs far more than three worlds each: halving furnace time after Steelworks looked great over three worlds and did nothing over the next three. In staged fights an electric base holds the day 32 and day 40 hordes with losses, a lab base holds day 40 with fewer losses and day 48 with heavy ones, four fully loaded bases with everything rebuilt each morning finish the cure in five nights (the weakest has its fire put out on the fourth), and a wind age base falls around day 16. The steam age's costs and speeds are tested for working, not for being fair.

- Campaign difficulty was set by the test player, a few games a chapter, and always starting that chapter fresh. The neighbours' trust, thefts and raids are tested for working, not for being fair.
- A friend's camp is a linked second game. You can't walk into it, and only two camps can link.
- Nothing stops a friend changing their own game to cheat, but what one message can give or take is capped.
- Migration, the horde player's points, the daily rules and the last night are tested for working, not for being fair.
- `mptest.js` failed once in six runs: a friend who had just rejoined showed a spot, and the host never saw it. The cause isn't known. If it happens again, look at what's sent straight after rejoining.
- The test player never builds a proper iron economy, so late-game balance is untested.
- The app has only been opened on an emulated phone. Not tested on a real phone, and High quality hasn't been timed on a real graphics card.
- Playing together: no relay server of our own, so very strict networks may not connect. If the host's tab is hidden, the game stops for everyone.
- The sounds were chosen by name and by measuring them, not by ear.
- Foremen, horses, mines and late upgrades are tested one by one, but the test player seldom gets that far.
- The balance of bosses, maps, difficulty, mood and bad weather has only been tried by the test player.
- Working both shifts, 16 simulated evening camps each at `zCount` 2.2: 9 won when nobody ever covers a night, 15 when Fill tonight is used on every night that nobody is worn out. With cover, `zCount` 2.7 won 12 and 3.2 won 11. Handing over to a mayor once learned (around day 9 to 19) won 13, against 15 without one, which is too close to call.
- Before that, 16 simulated evening camps each: with a 145 second day and `zCount` 2.2, 8 won. With the day cut to 130 and zombies hurting on touch, 7 won, with losses from night 7 to 25. Lost games finish first, so wait for all 16. Other modes haven't been played with either change, so they may be harder than they were.
- Nests with touch damage, by `nestbot.js`: a good player with 6 soldiers won none of 8 on day 16, and with 8 soldiers 6 of 8 on day 24 and all 8 on day 32. Two players won 0, 3 and 6 of 6.
- The balance of raids that last into the day, and of paid repairs, has only been tried by the test player.
- Difficulty numbers are in `T` at the top of `1data.js`.

- Medium and Large maps, and Extra hard, are tested for working, not for being fair.
- Keeping solo attacks apart (`SW.apart`) made it easier: `soloplayer.js` over eight worlds each way to day 32 (habits `wgb`) met 22 zombies a day instead of 34, and lost 10 buildings a day instead of 14. All eight reached the lab, usually by day 21, where seven did before, usually around day 29. Every ordinary night still had an attack, but a second one was rare. Neither side ever lost its fire. The test player doesn't clear nests or use a Lookout, so neither is measured.
- With fused Bloaters and small solo attacks that climb (`SW.ramp`): eight solo worlds met 24 zombies a day and lost 13 buildings a day (22 and 10 just before), all reached the lab around day 20, and the fire never went out. 16 evening camps won 12.
- Slower, silenceable Screamers: eight solo worlds each way to day 32 (habits `wgb`). From day 8 they met 43 zombies a day, against 41 before, and had 16 things broken at the end of a day instead of 22, but worlds varied from 9 to 44, so that may be chance. The fire never went out either way. The test player doesn't run at Screamers to silence them, so it mostly measures the guns.
- Screamers that only scream within 10 squares of a player, and Hot blast (furnaces 40% faster), measured together: eight solo worlds each way to day 32 (habits `wgb`). From day 8 they met 28 zombies a day instead of 41, and every new world met fewer than any old one. Buildings lost didn't fall: 18 a day instead of 16, but worlds varied from 7 to 45. The lab came around day 20 both ways, and the fire never went out.
- `scene2` failed once in ten runs, when the fire went out while its nests were being cleared. If only that one fails, run it again.
- `steamtest`'s 'a world from before the marsh' fails by chance, about one try in 200: a tree or rock somewhere already seen is lost when an old world gets its marsh. The cause isn't known. If only that one fails, run it again.
- `modetest`'s 'posted builder' fails by chance, about one time in ten: the fallen wall isn't back up in time. If only that one fails, run it again.
- `savetest`'s step where changing a carter's job drops the load fails by chance, about one time in 40. The cause isn't known. If only that one fails, run it again.
- `camptest`'s 'soldiers keep close' fails by chance about one time in eight. If only that one fails, run it again.
- Guns hitting nests made no clear difference: a skilled player (`nestbot.js`) with four guns beside the nest, 40 tries each way on eight days, in camp and in solo. Guns did 7% of the damage at most, as there's nearly always a zombie in range.
- Blast furnace, with nest guns and the wall choice in: eight solo worlds to day 32 (`wgb`), against the eight just before it. They met 30 zombies a day (28) and lost 13 buildings a day (18), and the lab came around day 18 (20). All of that could be chance. The fire never went out.
- Spitters, Brutes and Giants ignoring cages: eight solo worlds each way (`wgb`). From day 22, when most had cages, they met 39 zombies a day (37) and lost 25 buildings a day (19). Two bad worlds made that gap: the middle ones lost 12 or 13 both ways. By day 32 four had learned the cure (two before), and the fire never went out.
- Quicker, cheaper repairs made no clear difference: eight solo worlds lost 13 buildings a day both before and after, and 12 of 16 evening camps were won both times.
- Before Bloaters had a fuse, but with them safe to kill by hand, 16 evening camps each way: 10 won, against 13 before. Too close to call, as nothing in it makes camps harder.
- The playtest changes of 31 December 2026 (Screamers, fuller cure nights, samples from cages, cheaper steel, dearer electric age), eight solo worlds each way with `wgb`. Up to day 32 they met 33 zombies a day (23 before) and lost 16 buildings a day (11 before). Steam came on day 8 (9 before), electric around day 15 (16), the lab around day 21 (21). By day 40 seven had learned the cure and one had finished it. The fire went out twice, only after day 32. A run just before the last Bloater fix had four at the cure and two finished, on days 30 and 36, so worlds still differ a lot. The runs before stopped at day 32, with two at the cure. The test player now puts cages outside its walls: with them inside, one world in eight got to the cure by day 40, short of samples. Without attacks cages catch nothing, so `soloplayer.js` with -1 no longer reaches the cure.
- Cages that only draw in zombies within 4 squares' walk (January 2027), eight solo worlds each way to day 40 with `wgb`. Five finished the cure, against six before. From day 22 they met 58 zombies a day (59), the middle world lost 24 buildings a day (21), and the fire never went out. Three new worlds were out of samples for most of that time, and none of them finished. The test player puts its cages down without knowing which way attacks come and never moves them, so a person with a Lookout should do better, but nobody has tried it.
- Bloaters going off beside any building, and knocks that stop at walls: 11 of 16 evening camps won, against 14 before. Too close to call, but if anything harder.
- `YELL` and the Lookout's half minute are only measured by the test player, which never uses a Lookout.
- Unbreakable belts make solo a little easier. How much hasn't been measured.

## Waiting on the owner

- Several tree fellers can work the same trees, each at full speed. Changing that was offered and not answered, so leave it.
- Ideas for the right mouse button, offered and not chosen: send squads, quick repair or upgrade, copy a building, drag to remove.
- The branch `claude/font-check` is finished with. It's the owner's to delete.

## Ideas not built yet

- To look at: a Howler never calls for more in solo, as it stops once there are 150 zombies on the map and that world always holds hundreds. Making it work would make hordes harder, so ask first.
- Herbs in the marsh, for the solo world, and sea sounds for its coast.
- A page on itch.io.
- To look at: in solo, nights may never be skipped on a horde night, because `w.hn` has already moved on. Suspected from reading the code, not seen.

- Moving to Godot with bought models. Check the Animpic licence first, and keep raw models out of public repos.
