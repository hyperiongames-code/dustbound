# Dustbound

HTML5 canvas isometric wasteland survival game (The Long Dark style, Fallout feel). Claude maintains all code and assets; the player does no coding.

## Layout
- `source/src/*.js`: game code, concatenated in filename order by `source/build.sh` into `source/dustbound.html`. Shared globals. File order matters (a class extending another must be in a later file).
- `v1.0.0/index.html` + `assets/`: shipped web build.
- `exe-launcher/`: Go + go-webview2 wrapper. `index.html` (root): launcher card. `README.txt`.
- Key files: `4_game.js` (ITEMS, RECIPES, CATS/CAT_OF/CRAFT_MIN, useItem, craft), `4e_build.js` (build/craft catalog UI), `4f_fire.js` (placement, fire pits), `4g_icons.js` (procedural icons via `lazyIcon`), `4h_traps.js` (G.traps world pieces), `5_play.js` (update, enemies, targeting), `6_ui.js` + `6z_light.js` (menus), `7_main.js` (frame, version string), `7c_hd.js` (world drawing), `1_core.js` (input).

## Build workflow
1. Edit `source/src` and bump version string in `source/src/7_main.js` if needed.
2. `cd source && bash build.sh`; copy `dustbound.html` to `../v1.0.0/index.html`.
3. Test in built-in browser (preview config `dustbound`, serves root on :8765), then `preview_stop`.
4. Exe: `rm -rf exe-launcher/game && cp -r v1.0.0 exe-launcher/game && cd exe-launcher && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags="-s -w -H=windowsgui" -o Dustbound.exe .` then copy to `../Dustbound.exe`.
5. Tell the player what changed; say the exe was built but not run.

## Design rules
Scarce loot; difficulties Drifter/Scavenger/Hardened/Deadlands; UI text Barlow Condensed; item icons from the loot icon pack (new items get procedural `lazyIcon`); no cold/warmth mechanic; build menu is purely base building; crafting follows The Long Dark (some in the field `f:1`, others at a workbench `s:1-3`, cooking `k:1` needs a lit fire nearby); crafting UI matches build UI.

## Systems cheat sheet
- Recipe: `{o,n,c,f:1 | s:1..3, m (mending), k:1}`. A new item needs: ITEMS entry, RECIPES entry, CAT_OF, CRAFT_MIN, and an icon (`lazyIcon`, 128px).
- Placeables (`place:1`): fire pit/brazier are `G.fires` entries; everything else is a `G.traps` entry `{k,x,y,t,next,hp,got,w,m,done,end,cd}` handled in `4h_traps.js` (label, use, tick, draw) and placed in `4f_fire.js`.
- Time: `G.wt` world seconds, `HOUR=75`. Menus draw at logical size MW x MH (480x270) but update sees real W/H: store layout values during draw.
- Global names are shared across all files: check for clashes before adding helpers (`shadow` already exists in `2_art.js`).

## Browser test harness
```
requestAnimationFrame=()=>0; newGame(DIFF_KEYS[1]); state='play'; menus.length=0; window.T0=1000;
window.fr=()=>{window.T0+=16;frame(window.T0)}
```
Menus pause the sim (close them first). Use realistic ~16 ms steps (huge timestamps blank the canvas). Inject input with `INJ.down=1` etc. Check state through JS instead of screenshots where possible.
