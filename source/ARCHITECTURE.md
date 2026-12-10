# Dustbound: architecture notes
Read this first in any new session. Standing preferences are in STYLE.md.

## What it is
An HTML5 canvas game (no engine): 2D isometric wasteland survival in the spirit of
The Long Dark with a Fallout feel. One 480x270 logical canvas scaled by K to the window.

## Build
- `src/*.js` are concatenated in filename order by `build.sh` into one `dustbound.html`.
  File prefixes control load order (0_ data blobs, 1_ core, 2x_ systems, 3_ world, 4_ game data,
  5_ play loop, 6_ UI, 7_ main/draw, 8_ menus, 9_boot). Everything shares globals.
- Images load from `assets/` (`props.webp`, `tiles.webp`, `ground.webp`, `items.webp`, `audio/*.ogg`).
- Run `tests/run_all.sh` (Git Bash): builds, syntax-checks, runs every test. Must pass before shipping. The Python tests need Playwright (not installed on this PC); without it, test in the browser pane via `.claude/launch.json` (serves C:\Projects\Dustbound on :8765).

## Key systems (file : what)
- `1_core.js` : helpers, RNG, audio bus basics, `txt()/tw()` (Barlow Condensed UI font, embedded base64).
- `2_art.js`, `2d_icons.js` : old procedural art/icons (item icons are now overridden, see below).
- `2m_itemicons.js` : **all item icons** come from `assets/items.webp` (128px cells, order = `ITEMIC_IDS`).
- `2o_decay.js` : v10.3 decay art: 7 ruined lamp variants (`lampHD(v)`), sidewalk/asphalt crack overlays (`drawGroundDecay`), wall weathering (`drawWallDecay`, uses wall `dec`), century wreck overlay (`vehCentury`, vehicle decay `vd` 0-3).
- `2p_signs.js` : v10.5 business signs (`signTex`, `drawBldSign` for any building with `b.sign`, `drawYardSign`); names from `SIGNN`/`LANDMARK` (town) or POI names. Door faces are textures from `doorTex` in 2l_doors.js.
- `3b_rooms.js` : v10.6 rooms. `partitionRooms` (BSP, `RPAR` sizes per kind) runs inside makeBld before the door; `roomsForBld` types rooms (`assignRooms`) and furnishes them from `RECIPE` into `b.furn` (objFor returns those first). Partition walls are in `b.pw` (drawn plain). Kitchen/bath/garage floors via `b.fl`.
- `2q_fixtures.js` : hand-drawn toilet, tub, basin, oven, ksink (`fixHD`, built with the vehicle painter `vctx`).
- `2r_pylons.js` : pylon art (`pylonHD`, 4 states) and line rendering; pylons are generated per town-to-town road in `genPylons` (3_world.js) into `PYLM`.
- Town power: genTown places `pole` feats along `allLines` and records them in `TPOLE` (next/prev spans, `drops` to buildings); `drawTownWires` in 2r_pylons.js renders them. Rural poles keep the old fixed-offset wires.
- `2s_flora.js` : v10.7 vegetation (grassHD, bushHD, yuccaHD, weedHD, sticksHD, deadcropHD, treeHD), painted at res 1 with `blade()` tapered strokes and `twig()` recursion. These override the older versions in 2c_hdart.js. Keep world art at res 1: res .5 sprites are upscaled without smoothing and look blocky.
- `3c_districts.js` : v10.9 towns. `townStreets` builds a side-street grid (`STREET_S` block size) that roadSegs adds to the road network; `districtAt` zones downtown/residential/industrial (`DISTRICT` mixes and lot sizes); `fillBlocks` cuts each block into rows of lots facing its streets. genTown order: landmark, highway frontage, fillBlocks, street frontage, infill. `t._f` counts placement failures for debugging.
- `4c_tutorial.js` : v10.17 tutorial. `TUT` steps {t title, b() body, d() done-check}; `tutTick` (from updatePlay) advances past finished steps; `drawTutorial` draws the panel under the minimap; `setTutorial(on)`; state in `G.tut`, default from `SETTINGS.tut`.
- Fullscreen / UI scale: `toggleFullscreen()` (1_core.js) calls the exe binding `dbFullscreen` (exe-launcher/fullscreen_windows.go, borderless on the current monitor) or the HTML API in a browser. The HUD is drawn through `uiScaled()` (6_ui.js) at `uiK()` device pixels per HUD pixel, set by `SETTINGS.ui`; menus are not scaled.
- `2n_validate.js` : `validateData()` checks every item id in recipes, loot, cooking, builds, upgrades.
- `2g_vehicles.js` : procedural vehicles (22 kinds). `2l_doors.js` : openable doors, `SAFEB` safe building.
- `2h_rig.js` : tiny ray-marched 3D renderer for the player; poses cached by facing/frame.
- `2i_creatures3d.js` : enemy poses (husk, rat, bug, glower) using the same rig.
- `2j_audio.js`, `2k_ambience.js` : buses, sampled SFX (`SFXMAP`), ambience, radio static, `AudioMenu`.
- `3_world.js` : world generation by chunk, objects (`objFor`, `OBJ`), loot tables (`LOOT`). Towns/hamlets per road node; `LANDMARK` kinds (hospital, market, police) get `b.lm`, their containers `o.rich` and `LOOT.lm_<kind>` bonus loot. Ordinary containers are pre-ransacked by hash (`o.used`). Man-made junk only near roads (`rd.e<5.5`), ruined walls, or dump-site noise.
- World density per difficulty: `DIFFS` in 4_game.js carries `nc` (road-node spacing; `NC` is set in newGame/loadGame before any generation), `town`, `poi`, `ransack`, `lmRansack`, `lmF`, `prem`. Changing them changes the world for that difficulty.
- `4_game.js` : **game data** (`ITEMS`, `UPG`, `BUILD`, `RECIPES`, `COOK`), skills, `solidAt`, save/load.
- `5_play.js` : update loop, player, enemies, interaction. `6_ui.js`/`8_survival.js` : menus.
- `7c_hd.js` : high-res drawing of world, player, enemies, vehicles; `loadAssets` list. `7_main.js` : frame loop, boot.

## Iso projection
isoX = x - y, isoY = (x + y)/2 - z. Tiles are 16 px. `RP()` rounds to the pixel grid. Camera is locked to the player.

## Recipes for common changes
- **New item:** add to `ITEMS` (4_game.js); pick a pack icon, add it to the atlas (see below), append its id
  to `ITEMIC_IDS`; add to recipes/loot as needed; run tests (validateData fails if an icon is missing).
- **New icon:** only from the "640 post-apo survival loot icons" pack
  (Desktop\Dustbound\Assets\640_post-apo_survival_loot_icons\128x128). Rebuild `assets/items.webp`
  (10 columns of 128 px cells, same order as `ITEMIC_IDS`). Axes/knives come from the Wasteland Survival 24 pack.
- **Saves:** one world per slot (`dustbound_slot_<id>`), listed in `dustbound_slots` (4b_slots.js). `SAVE_KEY` points at the slot in play; `newGame` starts a new slot, `loadSlot(id)` loads one, `loadSave()` with no id reads the current or most recent slot. The pre-v10.12 key `dustbound_save_v6` is imported once and left untouched.
- **Change a save layout:** bump `SAVE_VER`, add a step to `SAVE_MIGRATE` in 4_game.js.
- **New prop art:** add it to `SEL` in build_assets.py (tint 'worn' for Smallest Apocalypse sprites), run `python build_assets.py`, copy `assets_build/props.webp` into the version's assets, add the key to `PROPKEY` (7c_hd.js) and `OBJ` (3_world.js).
- **New menu text:** use `txt()`; never the old pixel font.

## Windows exe
Go program (WebView2, no server window) embedding `index.html` and assets, unpacked to
`%LOCALAPPDATA%\Dustbound\game`. Source in `C:\Projects\Dustbound\exe-launcher` (Go 1.27 installed; `third_party\` libs via setup_deps.bat, wired in with go.mod `replace` lines). Put the version's index.html + assets in `exe-launcher\game`, build, copy to `Dustbound vX.exe` and `Dustbound.exe`.
Build: `GOFLAGS=-mod=mod GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags="-s -w -H=windowsgui"`.

## Licences / credits (also in README)
Toolbox SFX (Arcade UI Forge),
Barlow Condensed (OFL), loot icon pack, Wasteland Survival 24 icons, PtDesigns CC0 art packs.
