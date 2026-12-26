# Generates data/plan-dec-new.json ("Dec new") from the ADU room sheets dated Dec 26 2026
# (reference/adu-dec-26.pdf: bath, kitchen/entry/pantry, closet + laundry, master, office, living).
# Each sheet is one room with its own measurements; the sheets don't show how the rooms join, so the
# layout below is a best fit (see the notes on each piece). Re-run: python3 scripts/make-plan-dec-new.py
import json, os
root = os.path.join(os.path.dirname(__file__), '..')
base = json.load(open(os.path.join(root, 'data/default-plan.json')))
E, I = 0.5, 0.33
ft = lambda f, i=0: round(f + i / 12.0, 3)

# Key lines (feet). West half = living over kitchen; east half = office/hall/bath over master, closet below.
A = ft(19, 11)            # living (19'-2" inside) | office, hall, master
LIV_S = 13.0              # living is 13' deep, kitchen below it
KIT_S = 25.5              # kitchen 12'-6" deep
ENT_E = ft(5, 4)          # entry / closet / pantry column, 5'-4" (64")
OFF_E = A + 11            # office 11' (132") across the top
OFF_JOG = ft(4, 8)        # office right wall: 4'-8" (56") then steps in 24"
HALL_S = ft(9, 3.5)       # office left wall 9'-3.5" (111.5"), then the 3'-4" (40") hall
HALL_E = A + ft(4, 1.5)   # hall 49.5" wide
BATH_W = A + ft(9, 2)     # office lower part: 49.5" hall + 60.5" = 9'-2"
MASTER_N = HALL_S + ft(3, 4)
BATH_E = BATH_W + ft(10, 3)   # bath 10'-3" (123") x 7'-9" (95")
CLO_W = BATH_E - ft(11, 4.5)  # closet 11'-4.5" x 13'
CLO_S = KIT_S + 13

def W(i, a, b, c, d, ext=False, h=None, note=''):
    return dict(id=i, x1=round(a, 3), y1=round(b, 3), x2=round(c, 3), y2=round(d, 3), t=E if ext else I, ext=ext, h=h, note=note)
walls = [
    W('w1', 0, 0, OFF_E, 0, True), W('w2', OFF_E, 0, OFF_E, OFF_JOG, True),
    W('w3', OFF_E, OFF_JOG, BATH_E, OFF_JOG, True, note='North of the bath is left outside; no sheet covers that corner'),
    W('w4', BATH_E, OFF_JOG, BATH_E, CLO_S, True),
    W('w5', BATH_E, CLO_S, CLO_W, CLO_S, True), W('w6', CLO_W, CLO_S, CLO_W, KIT_S, True),
    W('w7', CLO_W, KIT_S, 0, KIT_S, True), W('w8', 0, KIT_S, 0, 0, True),
    W('w9', A, 0, A, ft(9, 7), note="Living right wall: 9'-7\" (115\") solid, then the 2'-9\" opening to the hall"),
    W('w10', A, ft(9, 7) + ft(2, 9.5), A, KIT_S),
    W('w11', A, HALL_S, HALL_E, HALL_S, note='Hall / office'), W('w12', HALL_E, HALL_S, HALL_E, MASTER_N),
    W('w13', A, MASTER_N, BATH_E, MASTER_N, note='Hall, office and bath / master'),
    W('w14', BATH_W, OFF_JOG, BATH_W, MASTER_N, note='Office / bath'), W('w15', BATH_W, OFF_JOG, OFF_E, OFF_JOG),
    W('w16', BATH_W + ft(2, 7) + I, OFF_JOG, BATH_W + ft(2, 7) + I, OFF_JOG + ft(3, 8), note='Toilet / shower divider (31" toilet space)'),
    W('w17', CLO_W, KIT_S, BATH_E, KIT_S, note='Master / closet'),
    W('w18', 0, 18, ENT_E, 18, note="Coat closet, 24\" deep"), W('w19', 0, ft(20, 2), ENT_E, ft(20, 2), note="Pantry 5' x 5'"),
    W('w20', ENT_E, 18, ENT_E, KIT_S),
]
def D(i, name, a, b, c, d, s, note='', typ='swing'):
    return dict(id=i, name=name, type=typ, x1=round(a, 3), y1=round(b, 3), x2=round(c, 3), y2=round(d, 3), swing=s, h=None, note=note)
GUESS = 'Placement between rooms is a best fit; the sheets are drawn one room at a time'
doors = [
    D('d1', 'Entry door', 0, 16.6, 0, 13.6, 1, '36" entry door'),
    D('d2', 'Coat closet door', 5.0, 18, 3.0, 18, 1),
    D('d3', 'Pantry door', ENT_E, 25.0, ENT_E, 22.5, -1, 'Swings into the pantry so it clears the back door'),
    D('d4', 'Back door', 8.6, KIT_S, 5.6, KIT_S, 1, '36" door between the pantry and the fridge'),
    D('d5', 'Office door', A + 0.25, HALL_S, A + 3.25, HALL_S, -1, '36"'),
    D('d6', 'Master door', A + 0.25, MASTER_N, A + 3.25, MASTER_N, 1, '36" door from the hall'),
    D('d7', 'Bath barn door', BATH_E - 4, MASTER_N, BATH_E - ft(7, 5), MASTER_N, -1,
      "Master sheet: barn door 4' to 7'-5\" (89\") from the corner. The bath sheet draws it on the bath's right wall instead", 'barn'),
    D('d8', 'Closet barn door', BATH_E - 4, KIT_S, BATH_E - ft(7, 5), KIT_S, 1, "4' to 7'-5\" from the corner; it slides onto the 4' of wall by the corner", 'barn'),
    D('d9', 'Toilet-side bath door', BATH_W, OFF_JOG + 2.6, BATH_W, OFF_JOG + 4.9, 1,
      'Bath sheet: "door to bath toilet" on the toilet-side wall (drawn as a pocket door). Placed into the office as a swing door: a guess'),
]
def N(i, name, a, b, c, d, sill, head, note=''):
    return dict(id=i, name=name, x1=round(a, 3), y1=round(b, 3), x2=round(c, 3), y2=round(d, 3), sill=sill, head=head, note=note)
windows = [
    N('win1', 'Living window', ft(5, 5), 0, ft(5, 5) + ft(5, 10.5), 0, ft(3, 2), 6.67, '70.5" wide, 38" off the floor, 65" from the corner'),
    N('win2', 'Master window', BATH_E, MASTER_N + 4.1, BATH_E, MASTER_N + 4.1 + ft(4, 8), 2.5, 6.67, "56\" wide with 48\" of wall each side; sill height not given"),
]
def R(i, name, x, y, w, d, mat, col, note=''):
    return dict(id=i, name=name, x=round(x, 3), y=round(y, 3), w=round(w, 3), d=round(d, 3), ceil=None, floor=col, note=note, floorMat=mat)
WOOD, TILE, LVP = '#9b7653', '#e8e4dc', '#b9b2a6'
rooms = [
    R('r1', 'Living Room', 0, 0, A, LIV_S, 'wood', WOOD, "19'-2\" x 13'"),
    R('r2', 'Kitchen', ENT_E, LIV_S, A - ENT_E, KIT_S - LIV_S, 'wood', WOOD, "14'-7\" (175\") x 12'-6\" (150\")"),
    R('r3', 'Entry', 0, LIV_S, ENT_E, 18 - LIV_S, 'tile24', '#8d8a84', '5\' (60") long'),
    R('r4', 'Coat Closet', 0, 18, ENT_E, ft(2, 2), 'lvp', LVP),
    R('r5', 'Pantry', 0, ft(20, 2), ENT_E, KIT_S - ft(20, 2), 'lvp', LVP, "5' x 5'"),
    R('r6', 'Office', A, 0, BATH_W - A, HALL_S, 'wood', WOOD, "11' (132\") at the top, 9'-2\" by the hall"),
    R('r7', 'Office nook', BATH_W, 0, OFF_E - BATH_W, OFF_JOG, 'wood', WOOD),
    R('r8', 'Office', HALL_E, HALL_S, BATH_W - HALL_E, MASTER_N - HALL_S, 'wood', WOOD, '60.5" from the hall'),
    R('r9', 'Hall', A, HALL_S, HALL_E - A, MASTER_N - HALL_S, 'wood', WOOD, '49.5" x 40"'),
    R('r10', 'Bath', BATH_W, OFF_JOG, BATH_E - BATH_W, MASTER_N - OFF_JOG, 'hex', TILE, "10'-3\" (123\") x 7'-9\" (95\")"),
    R('r11', 'Master Bedroom', A, MASTER_N, BATH_E - A, KIT_S - MASTER_N, 'wood', WOOD, 'Width not on the sheet: set by the office + bath above'),
    R('r12', 'Closet + Laundry', CLO_W, KIT_S, BATH_E - CLO_W, CLO_S - KIT_S, 'lvp', LVP, "11'-4.5\" (136.5\") x 13' (156\")"),
]
def It(i, label, kind, cx, cy, w, d, h, rot, color, note='', **kw):
    o = dict(id=i, label=label, kind=kind, cx=round(cx, 3), cy=round(cy, 3), w=w, d=d, h=h, rot=rot, color=color, note=note); o.update(kw); return o
bx = BATH_W + 0.17
items = [
    # Bath
    It('i1', 'Toilet', 'toilet', bx + 1.25, OFF_JOG + 1.2, 2.0, 1.5, 2.5, 90, '#f4f4f4'),
    It('i2', 'Shower', 'shower', (BATH_W + ft(2, 7) + I + BATH_E) / 2, OFF_JOG + 0.17 + ft(3, 8) / 2, round(BATH_E - BATH_W - ft(2, 7) - I - 0.45, 2), ft(3, 8), 7, 0, '#e8e8ea',
       "Shower 3'-8\" (44\") deep; sheet marks 60\" along the front"),
    It('i3', 'Sink cabinet', 'vanity', (BATH_W + BATH_E - ft(7, 5)) / 2 + 0.1, MASTER_N - 1.05, round(BATH_E - ft(7, 5) - BATH_W - 0.5, 2), 1.75, 2.8, 0, '#5a4636',
       'The bath sheet runs the sink cabinet along the whole wall; it is split here around the barn door', top='marble'),
    It('i4', 'Sink cabinet', 'vanity', BATH_E - 2.1, MASTER_N - 1.05, 3.6, 1.75, 2.8, 0, '#5a4636', top='marble'),
    # Kitchen
    It('i5', 'Kitchen island', 'island', A - 2 - 4 - ft(4, 2) / 2, LIV_S + ft(6, 8) / 2, ft(4, 2), ft(6, 8), 3, 0, '#3a4a5a', '50" x 80", 48" aisle to the counter', top='quartz'),
    It('i6', 'Counter', 'counter', A - 1.17, (LIV_S + 0.4 + KIT_S - 2) / 2, 2, round(KIT_S - 2 - LIV_S - 0.6, 2), 3, 0, '#e6e1d8', '24" deep; microwave spot below the range', top='quartz'),
    It('i7', 'Stove / oven', 'range', A - 0.17 - 1.05, 20.1, 3, 2.1, 3.05, 270, '#2d2e33', '36"'),
    It('i8', 'Fridge', 'fridge', 8.9 + 1.25, KIT_S - 1.55, 2.5, 2.6, 6, 180, '#b9bec6', '30"'),
    It('i9', 'Cabinets', 'counter', (11.5 + A - 0.2) / 2, KIT_S - 1.17, round(A - 0.2 - 11.5, 2), 2, 3, 0, '#e6e1d8', top='quartz'),
    It('i10', 'Pantry shelves', 'shelf', 0.25 + 0.65, ft(20, 2) + 2.75, 4.6, 1.3, 7, 90, '#c8b89c'),
    # Living
    It('i11', 'Sofa', 'sofa', A / 2, 8.0, 7.5, 3, 2.8, 0, '#5c5f78', 'Placeholder furniture; not drawn on the sheet'),
    # Master
    It('i12', 'King bed', 'bed', A + 0.2 + 3.4, 20.35, 6.8, 6.4, 2, 180, '#4a3f36'),
    It('i13', 'Dresser', 'cabinet', A + 7.8, MASTER_N + 0.17 + 0.75, 5.6, 1.5, 3, 0, '#6b5544'),
    It('i14', 'TV', 'tv', A + 7.8, MASTER_N + 0.35, 4.75, 0.3, 2.7, 0, '#111114', 'Above the dresser', elev=3.8),
    It('i15', 'Chair', 'chair', BATH_E - 1.9, MASTER_N + 4.3, 2.8, 2.8, 2.8, 270, '#7a6a8e'),
    It('i16', 'Side table', 'table', BATH_E - 1.6, MASTER_N + 4.1 + ft(4, 8) / 2, 1.6, 2.2, 2, 90, '#6b5544'),
    It('i17', 'Chair', 'chair', BATH_E - 1.9, MASTER_N + 4.1 + ft(4, 8) + 0.6, 2.8, 2.8, 2.8, 270, '#7a6a8e'),
    # Office
    It('i18', 'Desk', 'table', A + 4, 2.2, 5, 2.5, 2.5, 0, '#6b5544', 'Placeholder furniture; not drawn on the sheet'),
    # Closet + laundry
    It('i19', 'Washer / dryer', 'washer', BATH_E - 0.25 - 1.25, KIT_S + 0.25 + 1.5, 2.5, 3, 6.33, 0, '#eceef0', 'W/D, 36" deep, on the 4\' of wall by the barn door'),
    It('i20', 'Island storage', 'cabinet', (CLO_W + BATH_E) / 2, KIT_S + 6.6, 4, 4, 3, 0, '#e6e1d8', "4' x 4'"),
    It('i21', 'Closet hanging', 'shelf', CLO_W + 0.25 + 0.9, KIT_S + 7, 9, 1.8, 7, 90, '#c8b89c', 'Closet area'),
    It('i22', 'Closet hanging', 'shelf', CLO_W + 2.15 + 4, CLO_S - 0.25 - 0.9, 8, 1.8, 7, 0, '#c8b89c'),
]
plan = dict(specs=dict(base['specs'], name='ADU Dec new', designName='Dec new'), walls=walls, doors=doors, windows=windows,
            rooms=rooms, items=items, fixtures=[], checkIgnore=[])
json.dump(plan, open(os.path.join(root, 'data/plan-dec-new.json'), 'w'), indent=2)
print('data/plan-dec-new.json:', {k: len(v) for k, v in plan.items() if isinstance(v, list)})
