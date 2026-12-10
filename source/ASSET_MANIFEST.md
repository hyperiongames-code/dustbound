# Dustbound: asset manifest

What the game uses, and where it came from. Update this whenever an asset is added.

## Art packs (world props and tiles, packed into assets/props.webp, tiles.webp, ground.webp by build_assets.py / build_ground.py)
All under C:\Projects\Dustbound\Assets\ :
- wasteland_survival_abandoned_store_sprites_v1.0
- wasteland_survival_field_clinic_sprites_v1.0
- wasteland_survival_foundations_tiles_v1.0 (tiles and ground)
- wasteland_survival_salvage_workshop_sprites_v1.0
- wasteland_survival_survivor_camp_sprites_v1.0
- wasteland_survival_survivor_safehouse_sprites_v1.0
- smallest_apocalypse_overgrown_apartment_sprites_v1.0, _rooftop_cafe_, _supply_exchange_, _neighborhood_workshop_ (CC0, PtDesigns; v10.6 room furniture, weathered by the packer)

## Item icons (packed into assets/items.webp, order in src/2m_itemicons.js)
Source: 640_post-apo_survival_loot_icons\128x128\<file>.png unless marked WS (Wasteland_Survival_24_Free_Pack\Icons_128x128).

| Game item | Icon file |
|---|---|
| scrap | scrap_01 |
| wood | cooking_09 |
| stick | survival_28 |
| tinder | survival_26 |
| stone | scrap_45 |
| cloth | scrap_35 |
| plastic | scrap_38 |
| hide | scrap_37 |
| chitin | scrap_46 |
| gear | scrap_07 |
| elec | electronic_01 |
| chem | hazmat_06 |
| tape | medical_19 |
| filter | medical_24 |
| match | survival_03 |
| flint | survival_18 |
| lens | survival_17 |
| club | tool_02 |
| pipe | scrap_03 |
| axe | WS 21_axe |
| crudeaxe | survival_47 |
| hatchet | WS 21_axe |
| crudepick | farming_15 |
| pickaxe | tool_05 |
| machete | WS 19_knife |
| maul | tool_20 |
| torch | device_05 |
| lantern | device_01 |
| beans | food_01 |
| jerky | food_24 |
| rawmeat | food_46 |
| cookmeat | food_35 |
| dirtywater | drink_02 |
| water | drink_01 |
| soda | drink_06 |
| dustroot | food_41 |
| glowberry | food_44 |
| ironcorn | food_42 |
| bakedroot | food_34 |
| roastcorn | food_30 |
| tea | drink_10 |
| dustseed | farming_01 |
| glowseed | farming_09 |
| cornseed | farming_08 |
| stew | food_10 |
| bandage | medical_01 |
| medkit | medical_03 |
| splint | medical_07 |
| antibiotics | chems_01 |
| bedroll | survival_34 |
| antirad | chems_05 |
| book_fire | document_06 |
| book_cook | document_13 |
| book_scav | document_03 |
| book_mend | document_04 |
| book_fight | document_07 |
| book_garden | document_16 |
| book_rad | document_14 |
| coin | valuable_03 |
| robot | junk_34 |
| globe | junk_40 |
| record | junk_21 |
| comic | document_15 |
| badge | valuable_30 |
| watch | valuable_09 |
| duck | junk_35 |
| camera | tech_16 |
| crown | valuable_44 |

## Audio
- Footsteps and effects: Toolbox SFX (Arcade UI Forge), from Desktop\Toolbox_SFX_Free_v1\WAV, embedded in src/0_stepsnd.js and src/0_sfxsnd.js

## Font
- Barlow Condensed SemiBold (OFL), embedded in src/0_font.js

## Not used by the game
Moved to C:\Projects\Dustbound\assets unused\ (same folder structure as Assets\ and Audio\; move back to restore):
- smallest_apocalypse_balcony_farm_sprites_v1.0, smallest_apocalypse_foundations_tiles_v1.0, Isometric Kitchen Sprites, Spider, UrbanRuinsSurvivalAssetPack, walkingDead.png
- Loot icon pack: every size except 128x128, plus all 128x128 icons not in the table above
- Wasteland_Survival_24_Free_Pack: everything except the axe/knife 128px icons and LICENSE

Rule: add new item icons from the loot icon pack, then list them in the table above.

Pixel_Rocks (v10.32): world rocks/stones (props key 'rock'; grey/sand/toxic variants cropped from Assets/Pixel_Rocks, tinted in build_assets.py).

Urban Ruins Asset Pack (Glitch & Giggle Studios, v10.39): props listed in build_assets.py URBAN.

Dead trees (v10.42): varkalandar, opengameart.org/users/varkalandar (see Assets/Dead_Trees_varkalandar/CREDITS.txt).

## v10.90 Full Remaster Sheets (`source/art/remaster/`)
Hand-inked illustrated post-apocalyptic sheets segmented by `source/art/remaster/segment.py` and packed into `assets/bld.webp` (`build_bld.py`), `assets/ground.webp` (`source/build_ground.py`, 260x132), `assets/props.webp` (`source/build_assets.py`, RES=6), and `assets/vehicles.webp` (`repack_vehicles.py`, RES=6):
- `bld_walls_a.jpg`, `bld_walls_b.jpg`: 9 high-res wall strips, 6 building-specific windows, 4 wood/steel/bunker doors, 4 facade accents
- `bld_roofs.jpg`: 3 sloped roof planes (shingles, corrugated tin, terracotta tiles), 4 flat roofs, 2 chimneys, 8 rooftop props
- `bld_floors_ruins.jpg`: 8 interior floors, 4 ruins, farm water tower
- `ground_tiles.jpg`: 8 flat seamless wasteland terrain swatches
- `world_nature.jpg`: 5 gnarled dead trees, 4 quarry bedrock outcrops, 6 wasteland rocks (replaces Pixel_Rocks)
- `world_props_a.jpg`: 22 urban & street props (replaces Urban Ruins pixel pack)
- `world_machinery_fixtures.jpg`: 4 quarry machines, 5 bathroom/kitchen fixtures, staircase, campfire, radio, cable spool, chair, generator, rubble heap
- `world_camp_stations.jpg`: 18 survivor camp stations, benches, shelves, tables, clinic & home furniture
- `render_nature_poles.py` (v10.91): 3x-supersampled hand-inked wasteland trees (`rm_tree_0..7`), sculpted desert shrubs (`rm_bush_0..11`), desert yuccas (`rm_yucca_0..3`), and high-detail wooden electrical utility poles (`rm_pole_0..5`) packed into `assets/props.webp` at RES=6.
- `render_stairs.py` (v10.116): 3x-supersampled hand-inked isometric descending stairwell (`stairs_down.png` -> `stairsd_rm` in `assets/props.webp`, RES=6) with turned oak balusters, recessed-panel newel posts, wooden ball finials, molded floor curb, and clipped descending treads.
- `render_shrubs.py` (v10.117): 18 rugged 3x-supersampled hand-inked wasteland shrubs (`rm_bush_0..17.png`, 6 species × 3 variants, packed with mirrored variants as 24 entries in `assets/props.webp`, RES=6).
- `weather_survivor_face.py` (v10.117): wasteland survivor face re-imaging & hair-halo defringing applied to `doll_front` / `doll_back` in `assets/doll.webp`.

