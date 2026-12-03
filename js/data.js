/* Project data: everything the customer reads in the Details panel and captions.
   Units in the model: 1 unit = 1 foot. x: north(0) -> south(15). z: east/rear(0) -> west/road(30). */
window.H = window.H || {};
H.project = {
  name: 'Residence for Rakesh Ji',
  site: 'Bheta, Loni (Ghaziabad, U.P.)',
  plot: '15′-0″ × 30′-0″ corner plot',
  type: 'G+2 residential · 1 BHK per floor',
  source: 'FF–SF plan, drawn by Yudhveer (marked "not to scale")',
  version: '3D visualisation v1.0 · December 2026'
};

H.levels = [
  { id: 'gf', name: 'Ground floor', short: 'GF', sheet: 'A-101', y: 1.5 },
  { id: 'ff', name: 'First floor', short: 'FF', sheet: 'A-102', y: 11.5 },
  { id: 'sf', name: 'Second floor', short: 'SF', sheet: 'A-103', y: 21.5 },
  { id: 'tr', name: 'Terrace', short: 'Terrace', sheet: 'A-104', y: 31.5 }
];

H.areas = [
  ['Plot area', '450 sq ft', '41.8 m²'],
  ['Covered area per floor (approx.)', '416 sq ft', '38.6 m²'],
  ['Balcony per floor (FF, SF)', '34 sq ft', '3.2 m²'],
  ['Total covered area, GF + FF + SF', '1,248 sq ft', '115.9 m²'],
  ['Stair cabin (mumty) on terrace', '64 sq ft', '5.9 m²'],
  ['Open terrace', '386 sq ft', '35.9 m²']
];

H.heights = [
  ['Road / ground level', '±0′-0″'],
  ['Plinth (ground floor finish)', '+1′-6″'],
  ['First floor finish', '+11′-6″'],
  ['Second floor finish', '+21′-6″'],
  ['Terrace finish', '+31′-6″'],
  ['Top of parapet', '+35′-0″'],
  ['Top of stair cabin', '+40′-6″'],
  ['Top of water tank', '+44′-11″'],
  ['Clear room height (floor to slab)', '9′-6″'],
  ['Door head / window head', '7′-0″']
];

H.rooms = [
  ['Bedroom', '12′-0″ × 11′-0″', 'Vitrified tiles 2′×2′', 'Cupboard along north wall, window to gali and to rear'],
  ['Toilet', '5′-0″ × 6′-8″', 'Anti-skid ceramic, 7′ wall dado', 'WC, wash basin, shower, geyser, ventilator to gali'],
  ['Drawing / Dining', '11′-6″ × 18′-0″', 'Vitrified tiles 2′×2′', 'Window to gali, sliding doors to balcony'],
  ['Kitchen', '5′-7″ × 9′-8″', 'Vitrified tiles, granite counter', 'L-shaped platform, sink under window, chimney, open arch to dining'],
  ['Stairs (dog-leg)', '5′-6″ × 11′-0″', 'Granite treads and risers', '20 risers of 6″ per floor, MS handrail'],
  ['Balcony (L-shaped)', '3′-0″ wide', 'Anti-skid tiles', 'Wraps road side and gali side, MS railing 3′-6″ high'],
  ['Ground floor porch', '3′-0″ wide', 'Kota / paver stone', 'Main gate and 3 steps from road, main door, meter board, sump below, gali-side wall with grill']
];

H.doors = [
  ['D1', 'Flat entry door (from stair)', '3′-0″ × 7′-0″', 'Teak frame, flush shutter, mortise lock'],
  ['D2', 'Bedroom door', '2′-9″ × 7′-0″', 'Sal wood frame, flush shutter'],
  ['D3', 'Toilet door', '2′-3″ × 7′-0″', 'WPC frame and shutter (waterproof)'],
  ['SD1', 'Sliding door, dining → road balcony', '4′-2″ × 7′-2″', 'Aluminium / uPVC with toughened glass'],
  ['SD2', 'Sliding door, dining → gali balcony', '3′-5″ × 7′-2″', 'Aluminium / uPVC with toughened glass'],
  ['MD', 'Main door, ground floor porch', '3′-5″ × 7′-7″', 'Teak frame (chaukhat) and panelled teak shutter with brass trims, MS safety grill door in front, stone cladding surround, marble threshold'],
  ['A1', 'Open arch, kitchen ↔ dining', '2′-6″ × 7′-0″', 'Plastered opening, no shutter'],
  ['TD', 'Terrace door (stair cabin)', '2′-6″ × 7′-0″', 'MS steel door'],
  ['G1', 'Main gate (road)', '6′-8″ × 5′-6″, double leaf', 'MS frame and sheet, wood-finish slats, brass finials, powder coated charcoal; stone-clad pillars with lamps and nameplate']
];
H.windows = [
  ['W1', 'Bedroom, gali side', '2′-5″ × 4′-0″', 'Sill 3′-0″', 'Aluminium sliding, MS grill, chajja'],
  ['W2', 'Bedroom, rear', '3′-0″ × 3′-6″', 'Sill 3′-6″', 'Aluminium sliding, MS grill, chajja'],
  ['W3', 'Drawing room, gali side', '6′-2″ × 4′-0″', 'Sill 3′-0″', 'Aluminium sliding, MS grill, chajja'],
  ['W4', 'Kitchen, road side', '3′-0″ × 3′-4″', 'Sill 3′-6″', 'Aluminium sliding over sink, chajja'],
  ['V1', 'Toilet ventilator', '1′-10″ × 1′-6″', 'Sill 5′-6″', 'Louvred glass with exhaust fan'],
  ['V2', 'Stair cabin ventilator', '2′-0″ × 2′-0″', 'Sill 4′-6″', 'Louvred glass']
];

H.electrical = {
  perFloor: [
    ['Ceiling light points', '7', 'Bedroom, toilet, drawing, dining, kitchen, stair, balcony'],
    ['Ceiling fan points', '3', 'Bedroom, drawing, dining'],
    ['Switch boards', '5', 'Near every door, at 4′-0″ height'],
    ['6 A sockets', '9', 'Bedside ×2, dresser, TV ×2, sofa, dining, balcony, toilet shaver'],
    ['16 A power points', '5', 'Fridge, microwave, RO, geyser, chimney'],
    ['AC points (16 A)', '2', 'Bedroom and drawing room, outdoor units on gali wall'],
    ['TV / data point', '1', 'Drawing room'],
    ['Exhaust fan points', '2', 'Kitchen and toilet'],
    ['Distribution board', '1', '8-way MCB DB with 40 A RCCB, on dining wall near entry']
  ],
  common: [
    ['Electricity meter + main switch', 'Ground floor porch, on kitchen side wall, 5′ height'],
    ['Earthing', '2 earth pits (GF porch and gali side), 8 SWG copper'],
    ['Door bell', 'Each flat entry door and the gate'],
    ['Stair and terrace lights', 'One per landing, one on stair cabin'],
    ['Inverter / solar provision', 'Point near DB; conduit to terrace for future solar panels']
  ],
  cables: [
    ['Lights', '1.5 sq mm FRLS copper'],
    ['Fans and 6 A sockets', '2.5 sq mm FRLS copper'],
    ['AC, geyser, 16 A points', '4 sq mm FRLS copper'],
    ['Meter to DB (sub-main)', '6 sq mm FRLS copper'],
    ['Conduit', '25 mm PVC, concealed in slab and walls']
  ]
};

H.plumbing = {
  water: [
    ['Overhead tank (OHT)', '1,000 L PVC tank on stair cabin roof'],
    ['Underground sump', '2,000 L RCC sump under the ground floor porch'],
    ['Pump', '0.5 HP monoblock, auto-cut float switch'],
    ['Down-take mains', '2 risers: toilet riser (gali side) and kitchen riser (road side), 1″ CPVC'],
    ['Branches', '¾″ CPVC to each floor, ½″ to each fixture'],
    ['Hot water', '15 L geyser in each toilet, CPVC hot line to shower and basin'],
    ['Municipal connection', 'From road to sump with stop-cock and meter']
  ],
  drainage: [
    ['Soil-and-vent pipe (SVP)', '4″ uPVC SWR, outside toilet on gali wall, vent 3′ above terrace with cowl'],
    ['Kitchen waste stack', '3″ uPVC SWR on road face, through gully trap'],
    ['Floor traps', 'Nahani trap in toilet and balcony'],
    ['Inspection chambers', '1′-6″ × 1′-6″ brick chambers in gali, CI covers'],
    ['Sewer connection', '6″ line along gali to municipal manhole in road']
  ],
  rain: [
    ['Rain water pipes (RWP)', '2 nos. 4″ uPVC at gali-side corners (front and rear)'],
    ['Terrace slope', '1:100 towards RWP outlets, brick-bat coba waterproofing'],
    ['Balcony drains', '2″ spouts / pipes to the front RWP']
  ],
  fixtures: [
    ['Per toilet', 'Wall-hung or floor WC with cistern, wash basin, health faucet, shower mixer, geyser'],
    ['Per kitchen', 'Stainless steel single-bowl sink with drain board, RO point'],
    ['Per balcony', 'Garden tap']
  ]
};

H.structure = [
  ['System', 'RCC framed structure, brick infill walls'],
  ['Foundation', 'Isolated column footings ~4′×4′ at 5′ depth (confirm with soil test)'],
  ['Columns', '12 nos. 9″ × 12″, M20 concrete, Fe500 steel'],
  ['Beams', '9″ × 15″ along every grid line, plinth beam 9″ × 12″'],
  ['Slabs', '5″ thick RCC two-way slab, 3′ cantilever balcony'],
  ['Staircase', 'RCC waist-slab dog-leg stair, 6″ risers'],
  ['Walls', '9″ outer brickwork, 4½″ partitions, 1:6 cement mortar'],
  ['Plaster', '12 mm inside, 18 mm outside (two coats)']
];
H.finishes = [
  ['Floors', 'Vitrified tiles 2′×2′ in rooms; anti-skid in toilet and balconies; granite on stairs'],
  ['Kitchen', 'Black granite counter, 2′ dado tiles above platform'],
  ['Toilet', 'Wall tiles to 7′, waterproofing under floor'],
  ['Walls inside', 'Putty + acrylic emulsion paint'],
  ['Outside', 'Weather-proof exterior paint (cream), stone-tone cladding on kitchen front and stair cabin'],
  ['Doors / windows', 'As per schedule; MS grills on all windows'],
  ['Railings', 'MS vertical bars at 4″ c/c, powder coated charcoal'],
  ['Terrace', 'Brick-bat coba + tile finish, 3′-6″ parapet with coping']
];

H.notes = [
  'This 3D model is built from the owner\'s FF–SF plan. That plan is marked "not to scale".',
  'Written room sizes do not fully add up across the 15′ width (stair 5′-6″ + drawing 11′-6″ = 17′). Rooms are fitted proportionally inside the 15′ × 30′ plot. Verify all dimensions at site before construction.',
  'The ground floor plan was not supplied. It is assumed to repeat the typical floor, with the balcony zone used as an entry porch.',
  'Electrical and plumbing layouts are indicative, for discussion with the owner. Final routing by the site electrician and plumber.',
  'Structural sizes are indicative only. Final design by a qualified structural engineer.',
  'Building plan approval as per local development authority bylaws.'
];

H.glossary = [
  ['Elevation', 'A flat, straight-on view of one side of the house.'],
  ['Section', 'The house cut in half like a cake, so you can see every floor at once.'],
  ['Plan', 'A view from straight above with the roof removed, like a map of the rooms.'],
  ['Chajja', 'The small concrete shade above each window.'],
  ['Mumty', 'The small room on the terrace that covers the staircase.'],
  ['DB', 'Distribution board: the box with the switches (MCBs) for each circuit.'],
  ['SVP / RWP', 'Soil-and-vent pipe (toilet waste) / rain water pipe.'],
  ['OHT', 'Overhead water tank on the roof.']
];
