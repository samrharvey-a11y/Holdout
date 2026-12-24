# Holdout

Survival, tower defence and farming with zombies. One HTML file, no installs to play. Still placeholder blocks.

## Build and test

- `python3 build.py` joins the source files into `Holdout rough draft.html`, and a copy called `index.html` for GitHub Pages. Edit the sources, never the built file.
- `npm i playwright` once, then `node testplayer.js 2 14` plays 2 games up to day 14 and prints a line for each day. The scripts expect Chrome at `/usr/bin/google-chrome`, so change `executablePath` for your computer.
- Every script below exits with an error if a check fails. `node touch.js` checks touch building, walls and saving. `node scene2.js` checks hauling, winter, nests and winning. `npm i peer`, then `node mptest.js` plays four players and more in separate browsers. `node uitest.js` checks the rings, icons, refunds and god mode. `node savetest.js` fails if saving, retrying, removing buildings, carts or the wipe warning breaks.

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
- God mode (Menu) never saves, so the real camp is safe. It can also send any enemy, add survivors, unlock tech and reveal the map.
- Up to four players: the host's device runs the game and saves it, a guest's only draws it. Anything a guest can change must go through `CMD` in `7net.js`, and any new field they need to see must be in `KEYS`. Both need the same build. Night attacks grow by `T.friend` for each extra player. `PCOL` in `1data.js` sets the colours and how many can play.
- Crops only grow while worked.
- Clearing all three nests wins, then endless.
- Look: low-poly blocks, dark olive panels, orange accent.

## Known gaps

- The test player loses around day 13. It never builds a proper iron economy, so late-game balance is untested.
- Not tested on a real phone.
- Playing together: no relay server of our own, so very strict networks may not connect. If the host's tab is hidden, the game stops for everyone.
- Difficulty numbers are in `T` at the top of `1data.js`.

## Ideas not built yet

- Moving to Godot with bought models. Check the Animpic licence first, and keep raw models out of public repos.
