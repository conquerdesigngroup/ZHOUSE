# Generates data/plan-dec-new.json ("Dec new"), the back-garage ADU.
# Sizes come from the Dec 26 2026 room sheets (reference/adu-dec-26.pdf: bath, kitchen/entry/pantry,
# closet + laundry, master, office, living). Placement comes from the overhead sketch of Dec 26
# (reference/adu-dec-26-overhead.jpeg). Most sheets are drawn turned relative to the overhead sketch:
# kitchen, living, office and master are turned 90 deg left; the closet 90 deg right; the bath is as drawn.
# Re-run: python3 scripts/make-plan-dec-new.py
import json, os
root = os.path.join(os.path.dirname(__file__), '..')
base = json.load(open(os.path.join(root, 'data/default-plan.json')))
E, I = 0.5, 0.33
ft = lambda f, i=0: round(f + i / 12.0, 3)

# Columns (west to east): nook/bath, office, living | master, kitchen | closet, unlabeled space
LW = 13.0                    # living 13' wide; office 111.5" + 40" hall = 12'-7.5" plus walls
MW = LW + ft(12, 8)          # master 12'-8" (48" + 56" window + 48"); kitchen sheet says 12'-6"
RW = MW + 13                 # closet 13' (156") x 11'-4.5" (136.5")
# Rows
BATH_S = ft(7, 11)           # bath 7'-9" (95") deep + wall
BATH_W = LW - ft(10, 3) - I  # bath 10'-3" (123") wide, against the master
LIV_N = BATH_S + 9           # office 9' (108") deep below the bath
HALL_N = LIV_N - ft(4, 1.5)  # hall 49.5" x 40"
HALL_W = LW - ft(3, 4)
S = LIV_N + ft(19, 2)        # living 19'-2" deep sets the south wall
KIT_N = S - ft(19, 11)       # kitchen 14'-7" + 5'-4" entry/pantry = 19'-11"
CLO_S = ft(11, 4.5)
PAN_N = S - ft(5, 4)         # pantry 5' x 5' (64" with walls)
PAN_W = MW - ft(5, 4)        # pantry 5' x 5'
CC_W = PAN_W - ft(2, 2)      # coat closet 24" deep, beside the pantry; entry keeps its 60"

def W(i, a, b, c, d, ext=False, h=None, note=''):
    return dict(id=i, x1=round(a, 3), y1=round(b, 3), x2=round(c, 3), y2=round(d, 3), t=E if ext else I, ext=ext, h=h, note=note)
walls = [
    W('w1', 0, 0, RW, 0, True), W('w2', RW, 0, RW, S, True), W('w3', RW, S, 0, S, True), W('w4', 0, S, 0, 0, True),
    W('w5', BATH_W, 0, BATH_W, BATH_S, note='Bath / nook'), W('w6', 0, BATH_S, LW, BATH_S, note='Bath and nook / office'),
    W('w7', LW, 0, LW, LIV_N, note='Bath, office and hall / master'),
    W('w8', BATH_W + ft(2, 7) + I, 0, BATH_W + ft(2, 7) + I, ft(3, 8) + E / 2 + I / 2, note='Toilet / shower divider (31" toilet space)'),
    W('w9', HALL_W, HALL_N, LW, HALL_N, note='Office / hall'), W('w10', HALL_W, HALL_N, HALL_W, LIV_N),
    W('w11', 0, LIV_N, HALL_W + 0.08, LIV_N, note="Living north wall: solid, then the 2'-9.5\" opening into the hall"),
    W('w12', LW, KIT_N, MW, KIT_N, note='Master / kitchen'),
    W('w13', MW, 0, MW, S, note='Master and kitchen / closet and unlabeled space'),
    W('w14', MW, CLO_S, RW, CLO_S, note='Closet / unlabeled space'),
    W('w15', CC_W, PAN_N, MW, PAN_N, note='Coat closet and pantry'), W('w16', CC_W, PAN_N, CC_W, S), W('w17', PAN_W, PAN_N, PAN_W, S),
]
def D(i, name, a, b, c, d, s, note='', typ='swing'):
    return dict(id=i, name=name, type=typ, x1=round(a, 3), y1=round(b, 3), x2=round(c, 3), y2=round(d, 3), swing=s, h=None, note=note)
doors = [
    D('d1', 'Entry door', LW + 1.2, S, LW + 4.2, S, -1, '36" entry door'),
    D('d2', 'Coat closet door', CC_W, S - 0.6, CC_W, S - 2.6, 1),
    D('d3', 'Pantry door', PAN_W + 0.3, PAN_N, PAN_W + 2.8, PAN_N, 1),
    D('d4', 'Side door', MW, PAN_N - 0.1, MW, PAN_N - 3.1, 1, '36" door between the pantry and the fridge, into the unlabeled space'),
    D('d5', 'Office door', HALL_W, LIV_N - 0.3, HALL_W, LIV_N - 3.3, -1, '36" from the hall'),
    D('d6', 'Master door', LW, KIT_N - 0.15, LW, KIT_N - 3.15, 1, '36" from the hall'),
    D('d7', 'Bath barn door', LW, ft(3, 8) + 0.45, LW, BATH_S - 0.165 - ft(1, 7), -1,
      'Fills the gap between the shower and the sink cabinet as on the bath sheet (marked 48")', 'barn'),
    D('d8', 'Closet barn door', MW, 7.42, MW, 4, 1, "4' to 7'-5\" from the north corner, as on the master sheet", 'barn'),
    D('d9', 'Toilet-side door', BATH_W, 2.9, BATH_W, 5.23, 1, 'Bath sheet: "door to bath toilet" (drawn as a pocket door). Opens into the nook', 'barn'),
]
def N(i, name, a, b, c, d, sill, head, note=''):
    return dict(id=i, name=name, x1=round(a, 3), y1=round(b, 3), x2=round(c, 3), y2=round(d, 3), sill=sill, head=head, note=note)
lw0 = LIV_N + (230 - 135.5) / 12.0
windows = [
    N('win1', 'Living window', 0, round(lw0, 3), 0, round(lw0 + 70.5 / 12, 3), ft(3, 2), 6.67, '70.5" wide, 38" off the floor, 65" from the corner'),
    N('win2', 'Master window', LW + 4, 0, LW + 4 + ft(4, 8), 0, 2.5, 6.67, "56\" wide with 48\" of wall each side; sill height not given"),
]
def R(i, name, x, y, w, d, mat, col, note=''):
    return dict(id=i, name=name, x=round(x, 3), y=round(y, 3), w=round(w, 3), d=round(d, 3), ceil=None, floor=col, note=note, floorMat=mat)
WOOD, TILE, LVP, CONC = '#9b7653', '#e8e4dc', '#b9b2a6', '#8d8a84'
rooms = [
    R('r1', 'Nook', 0, 0, BATH_W, BATH_S, 'wood', WOOD, "Office sheet gives 4'-8\" (56\") here; the bath's 10'-3\" leaves only this much of the 13' width"),
    R('r2', 'Bath', BATH_W, 0, LW - BATH_W, BATH_S, 'hex', TILE, "10'-3\" (123\") x 7'-9\" (95\")"),
    R('r3', 'Office', 0, BATH_S, HALL_W, LIV_N - BATH_S, 'wood', WOOD, "9' (108\") deep; the office sheet's 11' side doesn't fit under the bath"),
    R('r4', 'Office', HALL_W, BATH_S, LW - HALL_W, HALL_N - BATH_S, 'wood', WOOD),
    R('r5', 'Hall', HALL_W, HALL_N, LW - HALL_W, LIV_N - HALL_N, 'wood', WOOD, '49.5" x 40"'),
    R('r6', 'Living Room', 0, LIV_N, LW, S - LIV_N, 'wood', WOOD, "13' x 19'-2\""),
    R('r7', 'Master Bedroom', LW, 0, MW - LW, KIT_N, 'wood', WOOD, "12'-8\" wide; depth is not on the sheet, set by the kitchen"),
    R('r8', 'Kitchen', LW, KIT_N, MW - LW, PAN_N - KIT_N, 'wood', WOOD, "12'-6\" (150\") x 14'-7\" (175\")"),
    R('r9', 'Entry', LW, PAN_N, CC_W - LW, S - PAN_N, 'tile24', CONC),
    R('r10', 'Coat Closet', CC_W, PAN_N, PAN_W - CC_W, S - PAN_N, 'lvp', LVP, '24" deep'),
    R('r11', 'Pantry', PAN_W, PAN_N, MW - PAN_W, S - PAN_N, 'lvp', LVP, "5' x 5'"),
    R('r12', 'Closet + Laundry', MW, 0, RW - MW, CLO_S, 'lvp', LVP, "13' (156\") x 11'-4.5\" (136.5\")"),
    R('r13', 'Unlabeled space', MW, CLO_S, RW - MW, S - CLO_S, 'concrete', CONC, 'Inside the outline on the overhead sketch, not labeled'),
]
def It(i, label, kind, cx, cy, w, d, h, rot, color, note='', **kw):
    o = dict(id=i, label=label, kind=kind, cx=round(cx, 3), cy=round(cy, 3), w=w, d=d, h=h, rot=rot, color=color, note=note); o.update(kw); return o
bw = BATH_W + I / 2
ENK = '#ebe8e1'                 # ENKOPING white wood effect
KC_W = MW - I / 2 - 3          # west edge of the 3' diagonal corner base
RG_X = KC_W - 2 - 1.5          # range center: 36" range, then the 24" microwave drawer, then the corner
dv = BATH_W + ft(2, 7) + I
isl_cy = S - 167 / 12.0 + ft(4, 2) / 2
items = [
    # Bath: as on its sheet. Toilet NW, shower NE, double sink along the office wall
    It('i1', 'Toilet', 'toilet', (bw + dv - I / 2) / 2, E / 2 + 1.0, 2.0, 1.5, 2.5, 90, '#f4f4f4'),
    It('i2', 'Shower', 'shower', (dv + I / 2 + LW - I / 2) / 2, E / 2 + ft(3, 8) / 2, round(LW - I / 2 - dv - I / 2, 2), ft(3, 8), 7, 0, '#e8e8ea', "3'-8\" (44\") deep"),
    It('i3', 'Sink cabinet', 'vanity', (bw + LW - I / 2) / 2, BATH_S - I / 2 - ft(1, 7) / 2, round(LW - I / 2 - bw - 0.2, 2), ft(1, 7), 2.8, 0, '#5a4636', 'Two sinks', top='marble'),
    # Kitchen: layout from the kitchen sheet (range on the master wall, fridge + cabinets on the east wall,
    # diagonal corner where they meet, 80" x 50" island with the sink, 48" aisle) built from IKEA SEKTION
    # boxes with ENKOPING white wood-effect fronts: 24" deep base, 30" boxes on 4.5" legs, 1.5" worktop = 36";
    # wall cabinets 15" deep x 40" tall from 54" up (top at 94"). The run lays out its own modules around the
    # range, microwave, dishwasher and sink; see src/kitchen.js.
    It('i4', 'Base cabinets (range wall)', 'counter', (LW + I / 2 + KC_W) / 2, KIT_N + I / 2 + 1, round(KC_W - LW - I / 2, 3), 2, 3, 0, ENK, 'SEKTION base cabinets, ENKOPING white wood effect, 24" deep', top='carrara', front='enkoping'),
    It('i5', 'Stove / oven', 'range', RG_X, KIT_N + I / 2 + 1.05, 3, 2.1, 3.05, 0, '#2d2e33', '36" slide-in range'),
    It('i24', 'Microwave drawer', 'microwave', RG_X + 1.5 + 1, KIT_N + I / 2 + 1, 2, 2, 2.875, 0, '#c4c8cc', '24" built-in microwave drawer (sheet: "micro?")', front='enkoping'),
    It('i23', 'Corner base (diagonal)', 'cornercab', KC_W + 1.5, KIT_N + I / 2 + 1.5, 3, 3, 3, 0, ENK, 'Diagonal corner as drawn on the kitchen sheet', top='carrara', front='enkoping'),
    It('i6', 'Base cabinets (east wall)', 'counter', MW - I / 2 - 1, (KIT_N + I / 2 + 3 + PAN_N - 5.75) / 2, round(PAN_N - 5.75 - KIT_N - I / 2 - 3, 3), 2, 3, 90, ENK, 'SEKTION base cabinets, ENKOPING white wood effect', top='carrara', front='enkoping'),
    It('i7', 'Fridge', 'fridge', MW - I / 2 - 1.3, PAN_N - 3.25 - 1.25, 2.5, 2.6, 6, 90, '#b9bec6', '30"'),
    It('i8', 'Kitchen island', 'island', LW + 0.2 + ft(6, 8) / 2, isl_cy, ft(6, 8), ft(4, 2), 3, 0, ENK, '80" x 50", 48" aisle to the counter; base cabinets back to back', top='carrara', front='enkoping'),
    It('i9', 'Island sink', 'sink', LW + 0.2 + ft(6, 8) / 2, isl_cy - 1.0, 2.25, 1.6, 3, 180, '#9aa3ad', 'Drawn on the overhead sketch; 27" bowl in a 30" sink base, matte black faucet', faucet='black'),
    It('i25', 'Dishwasher', 'dishwasher', LW + 0.2 + ft(6, 8) / 2 + 1.25 + 1, isl_cy - 1.0, 2, 2, 2.875, 180, '#b9bec6', '24" fully integrated, ENKOPING front', front='enkoping'),
    # Wall cabinets (SEKTION 15" deep) and a cabinet over the fridge
    It('i26', 'Wall cabinets, glass', 'wallcab', (LW + I / 2 + RG_X - 1.5) / 2, KIT_N + I / 2 + 0.625, round(RG_X - 1.5 - LW - I / 2, 3), 1.25, ft(3, 4), 0, ENK, 'Glass doors with lit shelves', front='enkoping', glass='1', elev=4.5),
    It('i27', 'Wall cabinet with range hood', 'wallcab', RG_X, KIT_N + I / 2 + 0.625, 3, 1.25, 2.5, 0, ENK, 'Built-in hood under the doors, 28" above the cooktop', front='enkoping', hood='1', elev=ft(7, 10) - 2.5),
    It('i28', 'Wall cabinets', 'wallcab', (RG_X + 1.5 + MW - I / 2) / 2, KIT_N + I / 2 + 0.625, round(MW - I / 2 - RG_X - 1.5, 3), 1.25, ft(3, 4), 0, ENK, '', front='enkoping', elev=4.5),
    It('i29', 'Wall cabinets', 'wallcab', MW - I / 2 - 0.625, (KIT_N + I / 2 + 1.25 + PAN_N - 5.75) / 2, round(PAN_N - 5.75 - KIT_N - I / 2 - 1.25, 3), 1.25, ft(3, 4), 90, ENK, '', front='enkoping', elev=4.5),
    It('i30', 'Cabinet over fridge', 'wallcab', MW - I / 2 - 1, PAN_N - 3.25 - 1.25, 2.5, 2, ft(1, 8), 90, ENK, '30" x 24" x 20"', front='enkoping', elev=ft(7, 10) - ft(1, 8)),
    It('i10', 'Pantry shelves', 'shelf', (PAN_W + MW) / 2, S - E / 2 - 0.65, 4.6, 1.3, 7, 0, '#c8b89c'),
    # Living / office (placeholders)
    It('i11', 'Sofa', 'sofa', LW - 4.5, LIV_N + 10, 7.5, 3, 2.8, 90, '#5c5f78', 'Placeholder furniture; not drawn'),
    It('i12', 'Desk', 'table', 3.5, BATH_S + 1.8, 5, 2.5, 2.5, 0, '#6b5544', 'Placeholder furniture; not drawn'),
    # Master: bed head on the kitchen wall, dresser + TV on the bath/office wall, chairs at the window
    It('i13', 'King bed', 'bed', LW + 7.6, KIT_N - I / 2 - 3.4, 6.8, 6.4, 2, 90, '#4a3f36'),
    It('i14', 'Dresser', 'cabinet', LW + I / 2 + 0.75, 10.1, 5, 1.5, 3, 90, '#6b5544'),
    It('i15', 'TV', 'tv', LW + I / 2 + 0.2, 10.1, 4.75, 0.3, 2.7, 90, '#111114', 'Above the dresser', elev=3.8),
    It('i16', 'Chair', 'chair', LW + 3.4, 1.9, 2.8, 2.8, 2.8, 180, '#7a6a8e'),
    It('i17', 'Side table', 'table', LW + 4 + ft(4, 8) / 2, 1.3, 2.2, 1.6, 2, 0, '#6b5544'),
    It('i18', 'Chair', 'chair', LW + 4 + ft(4, 8) + 1.3, 1.9, 2.8, 2.8, 2.8, 180, '#7a6a8e'),
    # Closet + laundry
    It('i19', 'Washer / dryer', 'washer', MW + I / 2 + 1.55, E / 2 + 1.25, 3, 2.5, 6.33, 0, '#eceef0', 'W/D, 36"'),
    It('i20', 'Island storage', 'cabinet', (MW + RW) / 2, CLO_S / 2 + 0.6, 4, 4, 3, 0, '#e6e1d8', "4' x 4'"),
    It('i21', 'Closet hanging', 'shelf', (MW + 3.4 + RW - E / 2 - 1.9) / 2, E / 2 + 0.9, round(RW - E / 2 - 1.9 - MW - 3.4, 2), 1.8, 7, 0, '#c8b89c', 'Closet area'),
    It('i22', 'Closet hanging', 'shelf', RW - E / 2 - 0.9, (E / 2 + CLO_S - I / 2) / 2, round(CLO_S - I / 2 - E / 2, 2), 1.8, 7, 90, '#c8b89c'),
]
fixtures = [
    dict(id='f1', kind='pendant', x=round(LW + 0.2 + ft(6, 8) / 2 - 1.2, 3), y=round(isl_cy, 3), rot=0, h=None, note='Black dome pendant over the island'),
    dict(id='f2', kind='pendant', x=round(LW + 0.2 + ft(6, 8) / 2 + 1.2, 3), y=round(isl_cy, 3), rot=0, h=None, note='Black dome pendant over the island'),
    dict(id='f3', kind='recessed', x=round(LW + 3.5, 3), y=round(KIT_N + 3.6, 3), rot=0, h=None, note=''),
    dict(id='f4', kind='recessed', x=round(RG_X + 1, 3), y=round(KIT_N + 3.6, 3), rot=0, h=None, note=''),
    dict(id='f5', kind='recessed', x=round(MW - 4, 3), y=round(KIT_N + 7.5, 3), rot=0, h=None, note=''),
    dict(id='f6', kind='recessed', x=round(MW - 4, 3), y=round(PAN_N - 2.5, 3), rot=0, h=None, note=''),
]
plan = dict(specs=dict(base['specs'], name='ADU Dec new', designName='Dec new'), walls=walls, doors=doors, windows=windows,
            rooms=rooms, items=items, fixtures=fixtures, checkIgnore=[])
json.dump(plan, open(os.path.join(root, 'data/plan-dec-new.json'), 'w'), indent=2)
print('data/plan-dec-new.json:', {k: len(v) for k, v in plan.items() if isinstance(v, list)})
print('footprint %.2f x %.2f ft; master depth %.2f; nook width %.2f' % (RW, S, KIT_N, BATH_W))
