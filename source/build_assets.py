"""Build the remastered Dustbound props/world atlas (source/assets_build/props.webp)
and metadata (source/src/0_assetdata.js).

Replaces ALL blocky Pixel_Rocks and low-res Urban Ruins sprites with our new
hand-inked illustrated sheets in source/art/remaster/cut/, adds hand-inked
dead trees, quarry machinery, bathroom/kitchen fixtures, camp crafting stations,
campfire ring, radio, stairs, and rubble, and enhances remaining PtDesigns
secondary props with unified ink-outline tone matching and crispness.
"""
import json, os, random
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(HERE, '..', 'Assets')
REM = os.path.join(HERE, 'art', 'remaster', 'cut')
OUT = os.path.join(HERE, 'assets_build')
os.makedirs(OUT, exist_ok=True)

PK = {
    'SH': 'wasteland_survival_survivor_safehouse_sprites_v1.0',
    'ST': 'wasteland_survival_abandoned_store_sprites_v1.0',
    'CL': 'wasteland_survival_field_clinic_sprites_v1.0',
    'WS': 'wasteland_survival_salvage_workshop_sprites_v1.0',
    'CA': 'wasteland_survival_survivor_camp_sprites_v1.0',
    'AP': 'smallest_apocalypse_overgrown_apartment_sprites_v1.0',
    'CF': 'smallest_apocalypse_rooftop_cafe_sprites_v1.0',
    'SE': 'smallest_apocalypse_supply_exchange_sprites_v1.0',
    'NW': 'smallest_apocalypse_neighborhood_workshop_sprites_v1.0',
}
Q = 1.5     # 6 px per logical px (4 * Q = 6) — matches bld.webp RES=6
RES = 6.0
OL = np.array([23, 17, 12], dtype=np.float32)


def pack_path(pack, name):
    d = f'{A}/{PK[pack]}/{PK[pack]}/sprites'
    if not os.path.isdir(d):
        d = f'{A}/{PK[pack]}/sprites'
    for f in os.listdir(d):
        if f.split('_', 1)[1][:-4] == name:
            return f'{d}/{f}'
    raise SystemExit('missing ' + pack + ' ' + name)


def unify_ink(im, sat=0.92, bright=0.98, sharp=40):
    """Unify color palette, sharpen micro-detail, and warm dark ink outlines to #17110c."""
    im = im.convert('RGBA')
    if sharp > 0:
        r, g, b, al = im.split()
        rgb = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(radius=0.8, percent=sharp, threshold=2))
        im = rgb.convert('RGBA')
        im.putalpha(al)
    a = np.array(im, dtype=np.float32)
    rgb = a[..., :3]
    lum = rgb.mean(2, keepdims=True)
    rgb = (rgb * sat + lum * (1.0 - sat)) * bright
    dark = np.clip((52.0 - lum) / 36.0, 0.0, 1.0)
    a[..., :3] = np.clip(rgb * (1.0 - dark) + OL * dark, 0, 255)
    return Image.fromarray(a.astype(np.uint8))


def tint_worn(im):
    """Century of dust & sun for gentler Smallest Apocalypse props + crisp ink match."""
    r, g, b, a = im.split()
    rgb = Image.merge('RGB', (r, g, b))
    rgb = ImageEnhance.Color(rgb).enhance(0.58)
    rgb = ImageEnhance.Brightness(rgb).enhance(0.88)
    dust = Image.new('RGB', rgb.size, (124, 106, 82))
    rgb = Image.blend(rgb, dust, 0.16)
    out = rgb.convert('RGBA')
    out.putalpha(a)
    return unify_ink(out, sat=0.96, bright=0.98, sharp=55)


def tint_stripped(im):
    """Darker rusted/stripped salvage look for looted quarry machinery."""
    r, g, b, a = im.split()
    rgb = Image.merge('RGB', (r, g, b))
    rgb = ImageEnhance.Color(rgb).enhance(0.38)
    rgb = ImageEnhance.Brightness(rgb).enhance(0.70)
    rust = Image.new('RGB', rgb.size, (92, 62, 42))
    rgb = Image.blend(rgb, rust, 0.24)
    out = rgb.convert('RGBA')
    out.putalpha(a)
    return out


def tint_shift(im, mul=(1, 1, 1), sat=1.0, flip=False):
    if flip:
        im = ImageOps.mirror(im)
    a = np.array(im.convert('RGBA'), dtype=np.float32)
    rgb = a[..., :3]
    if sat != 1.0:
        g = rgb.mean(2, keepdims=True)
        rgb = g + (rgb - g) * sat
    rgb = rgb * np.array(mul, dtype=np.float32)
    a[..., :3] = np.clip(rgb, 0, 255)
    return Image.fromarray(a.astype(np.uint8))


# ---- 1. BRAND-NEW HAND-INKED REMASTERED PROPS (replace old pixel/Urban/PtDesigns hero pieces) ----
# key -> list of (cut_name, logical_width, pad, variant_mode)
# variant_mode: None | 'mir' | 'warm' | 'cool' | 'strip'
REMASTER = {
    # Urban / street / containers (from world_props_a + world_camp_stations + world_machinery_fixtures)
    'barrel':    [('world_props_a_0', 10.5, 0.6, None), ('world_props_a_1', 10.5, 0.6, None), ('world_props_a_0', 10.5, 0.6, 'warm')],
    'toxbarrel': [('world_props_a_2', 13.0, 0.8, None), ('world_props_a_2', 13.0, 0.8, 'mir')],
    'crate':     [('world_props_a_3', 13.0, 0.6, None), ('world_props_a_6', 14.0, 0.6, None), ('world_props_a_3', 13.0, 0.6, 'cool')],
    'scrate':    [('world_props_a_4', 15.0, 0.6, None), ('world_props_a_4', 15.0, 0.6, 'mir')],
    'locker':    [('world_props_a_5', 11.5, 0.6, None), ('world_props_a_5', 11.5, 0.6, 'cool')],
    'glocker':   [('world_props_a_5', 11.5, 0.6, None), ('world_props_a_5', 11.5, 0.6, 'warm')],
    'toolbox':   [('world_props_a_8', 12.5, 0.6, None), ('world_props_a_6', 12.0, 0.6, None)],
    'gcabinet':  [('world_props_a_8', 13.5, 0.6, None), ('world_props_a_8', 13.5, 0.6, 'cool')],
    'medcab':    [('world_props_a_9', 11.0, 0.6, None)],
    'hydrant':   [('world_props_a_11', 8.0, 0.6, None), ('world_props_a_10', 9.5, 0.6, None), ('world_props_a_7', 19.0, 0.8, None)],
    'tires':     [('world_props_a_12', 14.0, 0.6, None), ('world_props_a_12', 14.0, 0.6, 'mir')],
    'scrappile': [('world_props_a_13', 16.0, 0.7, None), ('world_machinery_fixtures_15', 17.0, 0.7, None), ('world_props_a_13', 16.0, 0.7, 'mir')],
    'vending':   [('world_props_a_14', 13.5, 0.7, None)],
    'pump':      [('world_props_a_14', 13.5, 0.7, None), ('world_props_a_21', 14.0, 0.7, None), ('world_machinery_fixtures_14', 14.0, 0.7, None)],
    'couch':     [('world_props_a_15', 22.0, 0.8, None), ('world_props_a_15', 22.0, 0.8, 'cool')],
    'oldbed':    [('world_props_a_16', 21.0, 0.8, None)],
    'desk':      [('world_props_a_17', 18.0, 0.8, None)],
    'tv':        [('world_props_a_17', 15.0, 0.7, None), ('world_machinery_fixtures_11', 9.5, 0.6, None)],
    'sign':      [('world_props_a_19', 9.0, 0.6, None)],
    'barricade': [('world_props_a_18', 15.0, 0.7, None), ('world_props_a_20', 15.5, 0.7, None)],

    # Camp, crafting stations, furniture & clinic (from world_camp_stations + world_machinery_fixtures)
    'tent':      [('world_camp_stations_0', 26.0, 1.0, None)],
    'workbench': [('world_camp_stations_1', 19.0, 0.8, None)],
    'gbench':    [('world_camp_stations_1', 19.0, 0.8, None), ('world_camp_stations_1', 19.0, 0.8, 'cool')],
    'bench':     [('world_camp_stations_2', 14.0, 0.7, None)],
    'forge':     [('world_camp_stations_3', 14.5, 0.7, None)],
    'stove':     [('world_camp_stations_4', 14.0, 0.7, None)],
    'woodstove': [('world_camp_stations_4', 13.5, 0.7, None)],
    'collector': [('world_camp_stations_5', 20.0, 0.8, None)],
    'purifier':  [('world_camp_stations_6', 15.0, 0.7, None)],
    'planter':   [('world_camp_stations_7', 17.0, 0.7, None)],
    'shelf':     [('world_camp_stations_8', 15.0, 0.7, None)],
    'trophy':    [('world_camp_stations_8', 15.5, 0.7, None)],
    'aisle':     [('world_camp_stations_8', 15.0, 0.7, None), ('world_camp_stations_8', 15.0, 0.7, 'warm')],
    'table':     [('world_camp_stations_9', 16.5, 0.7, None), ('world_camp_stations_9', 16.5, 0.7, 'cool')],
    'dtable':    [('world_camp_stations_9', 17.5, 0.7, None), ('world_camp_stations_9', 17.5, 0.7, 'warm')],
    'wardrobe':  [('world_camp_stations_10', 14.0, 0.7, None)],
    'cabinet':   [('world_camp_stations_10', 13.5, 0.7, None), ('world_props_a_8', 12.5, 0.6, None)],
    'checkout':  [('world_camp_stations_11', 19.0, 0.8, None)],
    'counter':   [('world_camp_stations_11', 18.5, 0.8, None), ('world_camp_stations_11', 18.5, 0.8, 'warm')],
    'armchair':  [('world_camp_stations_12', 14.0, 0.7, None), ('world_camp_stations_12', 14.0, 0.7, 'cool')],
    'trolley':   [('world_camp_stations_13', 14.0, 0.7, None)],
    'mcot':      [('world_camp_stations_17', 21.0, 0.8, None)],
    'bed':       [('world_camp_stations_17', 21.0, 0.8, None)],
    'mscreen':   [('world_camp_stations_14', 17.5, 0.7, None)],
    'ivstand':   [('world_camp_stations_15', 9.0, 0.6, None)],
    'wheelchair':[('world_camp_stations_16', 14.0, 0.7, None)],
    'chair':     [('world_machinery_fixtures_13', 9.5, 0.6, None), ('world_machinery_fixtures_13', 9.5, 0.6, 'mir')],
    'wchair':    [('world_machinery_fixtures_13', 9.5, 0.6, None), ('world_machinery_fixtures_13', 9.5, 0.6, 'mir'), ('world_machinery_fixtures_13', 9.5, 0.6, 'warm'), ('world_machinery_fixtures_13', 9.5, 0.6, 'cool')],
    'campfire':  [('world_machinery_fixtures_10', 16.5, 1.2, None)],
    'radio':     [('world_machinery_fixtures_11', 11.5, 0.6, None)],
    'rubble':    [('world_machinery_fixtures_15', 18.5, 1.0, None), ('world_machinery_fixtures_15', 18.5, 1.0, 'mir'), ('world_machinery_fixtures_15', 16.5, 1.0, 'warm'), ('world_machinery_fixtures_15', 17.5, 1.0, 'cool')],
    'stairs_rm': [('world_machinery_fixtures_9', 26.0, 1.2, None)],
    'stairsd_rm':[('stairs_down', 46.0, 1.0, None)],

    # Bathroom & Kitchen Fixtures (replaces procedural fixHD!)
    'toilet':    [('world_machinery_fixtures_4', 10.5, 0.8, None)],
    'tub':       [('world_machinery_fixtures_5', 18.0, 1.0, None)],
    'basin':     [('world_machinery_fixtures_6', 12.0, 0.8, None)],
    'oven':      [('world_machinery_fixtures_7', 13.0, 0.8, None)],
    'ksink':     [('world_machinery_fixtures_8', 17.0, 0.8, None)],

    # Abandoned Quarry Machinery (replaces procedural excavHD/crusherHD/orecartHD/drillrigHD!)
    # index 0 = intact, 1 = intact mirrored/warm, 2 = stripped, 3 = stripped mirrored
    'excav':     [('world_machinery_fixtures_0', 54.0, 2.2, None), ('world_machinery_fixtures_0', 54.0, 2.2, 'warm'),
                  ('world_machinery_fixtures_0', 54.0, 2.2, 'strip'), ('world_machinery_fixtures_0', 54.0, 2.2, 'strip')],
    'crusher':   [('world_machinery_fixtures_1', 54.0, 2.2, None), ('world_machinery_fixtures_1', 54.0, 2.2, 'cool'),
                  ('world_machinery_fixtures_1', 54.0, 2.2, 'strip'), ('world_machinery_fixtures_1', 54.0, 2.2, 'strip')],
    'orecart':   [('world_machinery_fixtures_2', 24.0, 1.2, None), ('world_machinery_fixtures_2', 24.0, 1.2, 'mir'),
                  ('world_machinery_fixtures_2', 24.0, 1.2, 'strip'), ('world_machinery_fixtures_2', 24.0, 1.2, 'strip')],
    'drillrig':  [('world_machinery_fixtures_3', 28.0, 1.4, None), ('world_machinery_fixtures_3', 28.0, 1.4, 'mir'),
                  ('world_machinery_fixtures_3', 28.0, 1.4, 'strip'), ('world_machinery_fixtures_3', 28.0, 1.4, 'strip')],

    # Realistic Post-Apocalyptic Wasteland Trees (dead/dying pines, blast-snapped snags, hardy scrub oaks — NO spooky curls!)
    'deadtree':  [
        ('rm_tree_0', 32.0, 2.8, None), ('rm_tree_0', 31.0, 2.8, 'mir'),
        ('rm_tree_1', 31.0, 2.8, None), ('rm_tree_1', 30.0, 2.8, 'mir'),
        ('rm_tree_2', 26.0, 2.8, None), ('rm_tree_2', 25.0, 2.8, 'mir'),
        ('rm_tree_3', 26.0, 2.8, None), ('rm_tree_3', 25.0, 2.8, 'mir'),
        ('rm_tree_4', 26.0, 2.8, None), ('rm_tree_4', 25.0, 2.8, 'mir'),
        ('rm_tree_5', 42.0, 2.8, None), ('rm_tree_5', 40.0, 2.8, 'mir'),
        ('rm_tree_6', 42.0, 2.8, None), ('rm_tree_6', 40.0, 2.8, 'mir'),
        ('rm_tree_7', 43.0, 2.8, None), ('rm_tree_7', 41.0, 2.8, 'mir'),
    ],

    # Rugged Hand-Inked Wasteland Shrubs (18 unique species/shapes + 6 mirrored = 24 variations:
    # thorny briars, gnarled desert sagebrush, wild hawthorn berry scrub, parched tumble-scrub/thistle,
    # spiny greasewood, wind-bent ash-dusted heath)
    'bush':      [
        ('rm_bush_0', 22.0, 1.8, None),  ('rm_bush_1', 22.5, 1.8, None),  ('rm_bush_2', 22.0, 1.8, None),
        ('rm_bush_3', 21.5, 1.8, None),  ('rm_bush_4', 21.0, 1.8, None),  ('rm_bush_5', 22.5, 1.8, None),
        ('rm_bush_6', 21.0, 1.8, None),  ('rm_bush_7', 21.5, 1.8, None),  ('rm_bush_8', 22.0, 1.8, None),
        ('rm_bush_9', 21.5, 1.8, None),  ('rm_bush_10', 21.0, 1.8, None), ('rm_bush_11', 22.0, 1.8, None),
        ('rm_bush_12', 22.0, 1.8, None), ('rm_bush_13', 21.5, 1.8, None), ('rm_bush_14', 21.5, 1.8, None),
        ('rm_bush_15', 22.0, 1.8, None), ('rm_bush_16', 21.5, 1.8, None), ('rm_bush_17', 21.0, 1.8, None),
        ('rm_bush_0', 21.0, 1.8, 'mir'), ('rm_bush_3', 21.0, 1.8, 'mir'), ('rm_bush_6', 21.0, 1.8, 'mir'),
        ('rm_bush_9', 21.0, 1.8, 'mir'), ('rm_bush_12', 21.0, 1.8, 'mir'), ('rm_bush_15', 21.0, 1.8, 'mir'),
    ],

    # Crisp Hand-Inked Desert Yuccas / Agave Rosettes
    'yucca':     [
        ('rm_yucca_0', 22.0, 1.6, None), ('rm_yucca_1', 21.0, 1.6, None),
        ('rm_yucca_2', 22.0, 1.6, None), ('rm_yucca_3', 21.0, 1.6, None),
        ('rm_yucca_0', 21.5, 1.6, 'mir'), ('rm_yucca_1', 20.5, 1.6, 'mir'),
    ],

    # Ultra-Detailed Wooden Electrical Utility Poles (exact 38x68 logical canvas, ground anchor y=64 -> TP_TIPS locked!)
    'pole':      [
        ('rm_pole_0', 38.0, 4.0, None), ('rm_pole_1', 38.0, 4.0, None),
        ('rm_pole_2', 38.0, 4.0, None), ('rm_pole_3', 38.0, 4.0, None),
        ('rm_pole_4', 38.0, 4.0, None), ('rm_pole_5', 38.0, 4.0, None),
    ],

    # Quarry Bedrock Outcrops (replaces blocky Pixel_Rocks bedrock!)
    'bedrock':   [
        ('world_nature_5', 24.0, 1.8, None), ('world_nature_5', 22.0, 1.8, 'mir'),
        ('world_nature_6', 25.0, 1.8, None), ('world_nature_6', 23.0, 1.8, 'mir'),
        ('world_nature_7', 23.0, 1.8, None), ('world_nature_7', 21.0, 1.8, 'mir'),
        ('world_nature_8', 22.0, 1.8, None), ('world_nature_8', 20.0, 1.8, 'mir'),
    ],
}

# ---- 2. SECONDARY PTDESIGNS PROPS (kept for rich decor diversity & upgraded with crisp ink tone-matching!) ----
SEL = {
    'fridge':   [('ST', 'broken_refrigerator_cabinet', 0.40), ('ST', 'worn_display_freezer', 0.36)],
    'freezer':  [('ST', 'worn_display_freezer', 0.36), ('ST', 'broken_refrigerator_cabinet', 0.40)],
    'remains':  [('SH', 'backpack', 0.28), ('CA', 'provisions_sack', 0.28), ('CL', 'canvas_supply_trunk', 0.36)],
    'bag':      [('CA', 'provisions_sack', 0.24)],
    'lostbag':  [('SH', 'backpack', 0.26)],
    'rug':      [('SH', 'patched_rug', 0.55)],
    'lantern_deco': [('CA', 'camp_lantern', 0.28)],
    'mirror':   [('ST', 'cracked_mirror', 0.42)],
    'hbed':     [('AP', 'ivy_trimmed_bed', 0.54, 'worn')],
    'hutch':    [('CF', 'pastry_cabinet', 0.52, 'worn'), ('AP', 'window_planter_cabinet', 0.48, 'worn')],
    'exam':     [('CL', 'examination_bench', 0.48)],
    'monitor':  [('CL', 'portable_monitor', 0.36)],
    'msink':    [('CL', 'sink_station', 0.46)],
    'decoh': [
        ('SH', 'patched_rug', 0.50), ('SH', 'book_stack', 0.24), ('SH', 'boot_pair', 0.22), ('SH', 'canned_food_crate', 0.30),
        ('SH', 'water_jerrycan', 0.26), ('SH', 'map_board_without_lettering', 0.40), ('SH', 'rain_poncho_on_stand', 0.42),
        ('SH', 'folded_sleeping_bag', 0.30), ('CL', 'folded_blanket', 0.30), ('SH', 'cooking_pot', 0.22),
    ],
    'decos': [
        ('ST', 'damaged_checkout_counter', 0.48), ('ST', 'overturned_shopping_trolley', 0.40), ('ST', 'broken_basket', 0.26),
        ('ST', 'paper_carton_pile', 0.36), ('ST', 'glass_bottle_crate', 0.30), ('ST', 'floor_cleaning_bucket', 0.32),
        ('ST', 'mop_on_stand', 0.36), ('ST', 'plastic_water_crate', 0.30), ('ST', 'dented_food_cans', 0.24),
        ('ST', 'damaged_bench', 0.44), ('ST', 'rusty_trash_bin', 0.34),
    ],
    'decom': [
        ('CL', 'wheelchair', 0.42), ('CL', 'IV_stand', 0.46), ('CL', 'folding_screen', 0.48), ('CL', 'sink_station', 0.44),
        ('CL', 'examination_bench', 0.46), ('CL', 'medical_waste_bin', 0.32), ('CL', 'surgical_tray', 0.30),
        ('CL', 'handwashing_bucket', 0.30), ('CL', 'folded_blanket', 0.30),
    ],
    'decow': [
        ('WS', 'drill_press', 0.52), ('WS', 'generator', 0.42), ('WS', 'hydraulic_floor_jack', 0.36), ('WS', 'bench_vise', 0.30),
        ('WS', 'welding_cylinder', 0.44), ('WS', 'battery_bank', 0.36), ('WS', 'portable_work_light', 0.34),
        ('WS', 'broken_fan', 0.34), ('WS', 'wheelbarrow', 0.40), ('WS', 'wooden_pallet', 0.42), ('WS', 'chain_coil', 0.30),
        ('WS', 'cable_spool', 0.36), ('WS', 'socket_tool_tray', 0.28), ('WS', 'bolt_jar', 0.20), ('WS', 'welding_mask_on_stand', 0.36),
    ],
    'decoc': [
        ('CA', 'stacked_sandbags', 0.42), ('CA', 'wooden_barricade', 0.44), ('CA', 'firewood_pile', 0.38),
        ('CA', 'rolled_sleeping_mat', 0.32), ('CA', 'solar_panel_on_stand', 0.42), ('CA', 'rope_bundle', 0.26),
        ('CA', 'wash_bucket', 0.28), ('CA', 'fuel_can', 0.28), ('CA', 'camping_chair', 0.40), ('CA', 'rusty_bicycle', 0.44),
        ('CA', 'portable_battery', 0.30),
    ],
    'hdeco': [
        ('AP', 'book_stack', 0.24, 'worn'), ('AP', 'slipper_pair', 0.20, 'worn'), ('AP', 'folded_clothes', 0.24, 'worn'),
        ('AP', 'family_portrait_frame', 0.24, 'worn'), ('AP', 'cat_basket', 0.28, 'worn'), ('AP', 'firewood_basket', 0.26, 'worn'),
        ('AP', 'soup_pot', 0.22, 'worn'), ('AP', 'water_bucket', 0.24, 'worn'), ('AP', 'hand_sewn_cushion', 0.22, 'worn'),
        ('AP', 'patchwork_quilt', 0.30, 'worn'), ('AP', 'radio', 0.22, 'worn'), ('AP', 'solar_reading_lamp', 0.30, 'worn'),
        ('CF', 'book_basket', 0.26, 'worn'), ('CF', 'guitar_stand', 0.34, 'worn'), ('ST', 'damaged_wall_clock', 0.24),
        ('SE', 'shoe_pair', 0.20, 'worn'),
    ],
}

# Extend decos / decow with our hand-inked dumpster, trash bin, cable spool & generators
EXTRA_DECO = {
    'decos': [('world_props_a_7', 18.0, 0.8, None), ('world_props_a_10', 9.0, 0.6, None)],
    'decow': [('world_props_a_21', 13.0, 0.7, None), ('world_machinery_fixtures_12', 10.0, 0.6, None), ('world_machinery_fixtures_14', 13.0, 0.7, None)],
}


def load_rem(cut_name, lw, vmode):
    im = unify_ink(Image.open(os.path.join(REM, f'{cut_name}.png')), sat=0.93, bright=0.98, sharp=35)
    tw = max(4, round(lw * RES))
    th = max(4, round(im.height * tw / im.width))
    sm = im.resize((tw, th), Image.LANCZOS)
    if vmode == 'mir':
        sm = ImageOps.mirror(sm)
    elif vmode == 'warm':
        sm = tint_shift(sm, (1.05, 0.96, 0.88), sat=0.92, flip=True)
    elif vmode == 'cool':
        sm = tint_shift(sm, (0.91, 0.94, 0.98), sat=0.84, flip=False)
    elif vmode == 'strip':
        sm = tint_stripped(sm)
    return sm


def main():
    items = []
    cache = {}

    # 1. Add all brand-new hand-inked remastered props
    for key, lst in REMASTER.items():
        for i, (cn, lw, pad, vmode) in enumerate(lst):
            ck = ('RM', cn, lw, vmode)
            if ck not in cache:
                cache[ck] = load_rem(cn, lw, vmode)
            items.append({'key': key, 'ck': ck, 'pad': pad})

    # 2. Add remastered hand-inked wasteland rocks (grey, sandstone, toxic — replaces Pixel_Rocks!)
    # Keeping small stones subtle (3.8 - 6.0 logical px) so ground stays clean as intended in v10.34
    ROCK_SPEC = [
        ('grey', [('world_nature_9', 4.0, None), ('world_nature_10', 5.2, None), ('world_nature_9', 4.6, 'mir'), ('world_nature_10', 4.2, 'mir'),
                  ('world_nature_9', 3.6, 'cool'), ('world_nature_10', 5.8, 'cool')]),
        ('sand', [('world_nature_11', 4.4, None), ('world_nature_12', 5.4, None), ('world_nature_11', 3.8, 'mir'), ('world_nature_12', 4.8, 'mir'),
                  ('world_nature_11', 5.0, 'warm'), ('world_nature_12', 4.0, 'warm')]),
        ('tox',  [('world_nature_13', 4.6, None), ('world_nature_14', 5.0, None), ('world_nature_13', 3.8, 'mir'), ('world_nature_14', 4.4, 'mir')]),
    ]
    rockgroups = []
    rock_idx = 0
    for gname, rlist in ROCK_SPEC:
        start = rock_idx
        for cn, lw, vm in rlist:
            ck = ('RMROCK', gname, cn, lw, vm)
            if ck not in cache:
                cache[ck] = load_rem(cn, lw, vm)
            items.append({'key': 'rock', 'ck': ck, 'pad': 0.5})
            rock_idx += 1
        cnt = rock_idx - start
        rockgroups.append([start, cnt, cnt])

    # 3. Add secondary PtDesigns props (enhanced with crispness + warm ink tone-matching)
    for key, lst in SEL.items():
        for ent in lst:
            pack, name, s = ent[:3]
            s = s * 0.8
            tint_k = ent[3] if len(ent) > 3 else None
            im = Image.open(pack_path(pack, name)).convert('RGBA')
            w, h = im.size
            tw, th = max(1, round(w * s * Q)), max(1, round(h * s * Q))
            ck = ('PT', pack, name, tw, th, tint_k)
            if ck not in cache:
                sm = im.resize((tw, th), Image.LANCZOS)
                if tint_k == 'worn':
                    sm = tint_worn(sm)
                else:
                    sm = unify_ink(sm, sat=0.90, bright=0.96, sharp=55)
                cache[ck] = sm
            pad = round(8 * s / 4, 2)
            items.append({'key': key, 'ck': ck, 'pad': pad})

    # 4. Append extra hand-inked decor variants
    for key, lst in EXTRA_DECO.items():
        for cn, lw, pad, vm in lst:
            ck = ('RM', cn, lw, vm)
            if ck not in cache:
                cache[ck] = load_rem(cn, lw, vm)
            items.append({'key': key, 'ck': ck, 'pad': pad})

    # ---- Shelf-pack unique sprites into props.webp ----
    uniq = sorted(cache.items(), key=lambda kv: -kv[1].size[1])
    AW = 3072
    x = y = rowh = 0
    pos = {}
    for ck, im in uniq:
        w, h = im.size
        if x + w > AW:
            x = 0
            y += rowh + 2
            rowh = 0
        pos[ck] = (x, y)
        x += w + 2
        rowh = max(rowh, h)
    AH = y + rowh
    atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
    for ck, im in cache.items():
        atlas.paste(im, pos[ck])

    out_png = os.path.join(OUT, 'props.png')
    out_webp = os.path.join(OUT, 'props.webp')
    atlas.save(out_png, optimize=True)
    atlas.save(out_webp, 'WEBP', quality=92, method=6)

    meta = {}
    for it in items:
        ck = it['ck']
        im = cache[ck]
        px, py = pos[ck]
        w, h = im.size
        lw, lh = w / RES, h / RES
        meta.setdefault(it['key'], []).append([px, py, w, h, round(lw, 2), round(lh, 2), round(it['pad'], 2)])
    with open(os.path.join(OUT, 'props.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f)

    # Tiles atlas (keep foundations tiles metadata intact for any fallback/fence piece)
    F = f'{A}/wasteland_survival_foundations_tiles_v1.0/wasteland_survival_foundations_tiles_v1.0'
    if not os.path.isdir(F):
        F = f'{A}/wasteland_survival_foundations_tiles_v1.0'
    tiles_im = unify_ink(Image.open(f'{F}/atlas.png'), sat=0.92, bright=0.98, sharp=45)
    tiles_im.save(os.path.join(OUT, 'tiles.png'), optimize=True)
    tiles_im.save(os.path.join(OUT, 'tiles.webp'), 'WEBP', quality=92, method=6)
    man = json.load(open(f'{F}/manifest.json'))
    tiles = {a['name']: a['atlas_rect'] for a in man['assets']}
    with open(os.path.join(OUT, 'tiles.json'), 'w', encoding='utf-8') as f:
        json.dump(tiles, f)

    js = (
        'const ROCKGROUPS=' + json.dumps(rockgroups, separators=(',', ':')) + ';\n'
        'const PROPMETA=' + json.dumps(meta, separators=(',', ':')) + ';\n'
        'const TILEMETA=' + json.dumps(tiles, separators=(',', ':')) + ';\n'
    )
    with open(os.path.join(HERE, 'src', '0_assetdata.js'), 'w', encoding='utf-8') as f:
        f.write(js)

    print(f'props.webp: {AW}x{AH}, {len(cache)} unique sprites, {len(meta)} keys, {os.path.getsize(out_webp)//1024} KB')


if __name__ == '__main__':
    main()
