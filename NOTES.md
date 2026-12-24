# Holdout

Survival, tower defence and farming with zombies. One HTML file, no installs to play. Still placeholder blocks.

## Build and test

- `python3 build.py` joins the source files into `Holdout rough draft.html`, and a copy called `index.html` for GitHub Pages. Edit the sources, never the built file.
- `npm i playwright` once, then `node testplayer.js 2 14` plays 2 games up to day 14 and prints a line for each day. The scripts expect Chrome at `/usr/bin/google-chrome`, so change `executablePath` for your computer.
- Every script below exits with an error if a check fails. `node touch.js` checks touch building, walls and saving. `node scene2.js` checks hauling, winter, nests and winning. `npm i peer`, then `node mptest.js` plays four players and more in separate browsers. `node uitest.js` checks the rings, icons, refunds and god mode. `node worldtest.js` checks maps, difficulty, bosses, roles, mood, weather, requests, survivor gear and the tutorial. `node rulestest.js` checks towers, repairs, squads, raids, the bell and trading. `node savetest.js` fails if saving, retrying, removing buildings, carts or the wipe warning breaks.

## Files

| File | What's in it |
|---|---|
| `1data.js` | All the numbers: costs, jobs, weapons, tech, traits, enemies. Start here for balance |
| `2mesh.js` | 3D shapes. Each object is baked into one mesh to keep draw calls low |
| `3world.js` | Map, fog of war, pathfinding, zones, saving |
| `4sim.js` | Rules: building, jobs, enemies, combat, dawn and dusk |
| `5ui.js` | Panels, tap rings, god mode, build mode, touch and keyboard |
| `icons/` | One picture per icon. Swap a file for your own SVG, PNG, WebP or JPG with the same name (`wood.svg` or `wood.png`, not both), then build |
| `6draw.js` | Animations, health bars, map, weather, main loop |
| `page.html` | Page and styles |
| `7net.js` | Playing with friends |
| `three.min.js` | three.js r128 |
| `peerjs.min.js` | PeerJS 1.5.5, connects players |

## Rules worth keeping

- One person to a stand, one farmer to a plot.
- Walls block everyone. Gates let your people through and are weaker.
- Resources are one shared pool. Wild drop-offs are the exception: they hold their own stock until carted home, but defences within 7 squares can spend it. Removing one leaves its stock in a pile.
- Raiders on wild buildings are extra. They never reduce the attack on the camp, and they stay until cleared.
- Removing pays back everything while a building is going up and half once it's built, less any damage. Wild buildings pay back into the nearest drop-off.
- Buildings finish by themselves, and three times faster with help. Until then they take `T.frail` times the damage. Repairs use up `T.repair` of what the building was made from, upgrades included.
- Raiders don't leave at dawn. Half of them (`soft`) go for buildings that no manned stand, soldier or player is near. Night gunners and soldiers stay on until they're gone, and the game doesn't save by itself during a day raid, so a retry never starts from a lost position.
- Soldiers are the `patrol` job in the code, which is its old name, so old saves load. There are three squads (`SQUAD`), each on patrol, guard, follow or attack. The bell overrides them all, and halves work the next day.
- Each trade costs `T.glut` more every time it's used, and drops back one step each morning.
- `BT` in `1data.js` says which tech shows on which building's ring. The last item of each `TREE` row is its picture.
- Maps are in `LAND`. `wat` holds the water (1) and the planks across it (2), and old walls are nature of the kind `ruin`. `hard(i)` says what nothing can walk through, and `dry(x,z)` finds the nearest square that something can stand on, so use it for anything new that appears on the map.
- `opts` is what this device remembers: the difficulty and map for the next new camp, and the tutorial. `lev` and `land` belong to the camp being played.
- Bosses take turns in the order of `BOSS`, every fifth night, and a second joins in after day 20.
- Mood (`p.mo`) runs from 0 to 100, and 50 is normal speed. `moods(p)` lists what changes it each morning, for both the rules and the screen.
- Tomorrow's weather is `nwx`, picked a day ahead so players can prepare.
- Only one request (`quest`) runs at a time. It is plain data, so it saves and reaches friends as it is.
- God mode (Menu) never saves, so the real camp is safe. It can also send any enemy, add survivors, unlock tech and reveal the map.
- Up to four players: the host's device runs the game and saves it, a guest's only draws it. Anything a guest can change must go through `CMD` in `7net.js`, and any new field they need to see must be in `KEYS`. Both need the same build. Night attacks grow by `T.friend` for each extra player. `PCOL` in `1data.js` sets the colours and how many can play.
- Crops only grow while worked.
- Clearing all three nests wins, then endless.
- Look: low-poly blocks, dark olive panels, orange accent.

## Known gaps

- The test player loses around day 13. It never builds a proper iron economy, so late-game balance is untested.
- Not tested on a real phone.
- Playing together: no relay server of our own, so very strict networks may not connect. If the host's tab is hidden, the game stops for everyone.
- The balance of bosses, maps, difficulty, mood and bad weather has only been tried by the test player.
- The balance of raids that last into the day, and of paid repairs, has only been tried by the test player.
- Difficulty numbers are in `T` at the top of `1data.js`.

## Ideas not built yet

- Moving to Godot with bought models. Check the Animpic licence first, and keep raw models out of public repos.
