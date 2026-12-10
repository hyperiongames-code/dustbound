DUSTBOUND
=========
Open index.html for the launcher, or open v1.0.0\index.html directly.

Dustbound loads its art from the "assets" folder next to its index.html,
so keep those together.

If the game stays on the loading screen when double-clicked, your browser is blocking
local files: run "Play Dustbound (local server).bat" instead (needs Python)
and the launcher opens at http://localhost:8765.

source\ holds the game source (src\*.js are joined by build.sh into dustbound.html)
and the scripts that build the art sheets from the PtDesigns Wasteland Survival packs (CC0).

WINDOWS APP
-----------
Dustbound.exe is a single-file Windows version of Dustbound (v1.0.0).
Double-click it and the game opens in its own window. There is no server and no console window;
it uses the Microsoft Edge WebView2 engine that comes with Windows 10/11. Close the window to quit.
Saved games and settings are kept in %LOCALAPPDATA%\Dustbound. Source and rebuild steps: exe-launcher\.

CREDITS
-------
Footsteps and sound effects: Toolbox SFX by Arcade UI Forge (arcadeuiforge.itch.io), used under its free licence.
Typeface: Barlow Condensed by Jeremy Tribby, SIL Open Font License 1.1 (see FONT_LICENSE_Barlow.txt).
Item icons: "640 Post-Apo Survival Loot Icons" and "Wasteland Survival 24 Free Item Icons" (axe, machete), used as incorporated game assets under their asset licences.
Project notes: source\ARCHITECTURE.md, STYLE.md, ASSET_MANIFEST.md.

Debug menu: press F1 in game (spawn items/creatures, god mode, speed, time, weather).

Build mode: B (R3 on a pad). Q/1-9 piece, M material, R rotate, V level, E/click place, X/right-click remove, U undo.
