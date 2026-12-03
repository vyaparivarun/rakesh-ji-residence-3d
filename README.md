# Rakesh Ji Residence · interactive 3D

Interactive 3D model of a G+2 house on a 15′ × 30′ corner plot at Bheta, Loni (Ghaziabad). It is built from the owner's FF–SF plan.

**Tabs**
- **Outside**: 3D (with 360° spin), street view, front / left / right / rear elevations with level markers, roof plan, and Section A–A.
- **Floors**: ground, first and second floor and terrace plans, with dimensions, column grid, door and window tags, room labels, north arrow and title block. There is also a 3D cut-away of each floor.
- **Walk inside**: eye-level views of every room on every floor, plus the terrace.
- **Services**: electrical, water supply, drainage, rain water and structure layers, shown on a see-through building with a legend.
- **Details**: area statement, levels, room schedule, door and window schedule, electrical and plumbing schedules, structure and finishes, the original drawing, and notes.

**Tech**: a static site using three.js r128, vendored in `/vendor`. It has no build step, so you can open `index.html` with any static server.

```
python3 -m http.server 8000   # then open http://localhost:8000
```

**Files**
- `js/data.js`: project data and schedules (edit text here)
- `js/build.js`: building geometry (1 unit = 1 ft; x north→south, z rear→road)
- `js/mep.js`: electrical and plumbing layers
- `js/annot.js`: dimensions, grids, tags and level markers
- `js/app.js`: cameras, modes and UI
- `js/details.js`: the Details panel

**Disclaimer**: this is an indicative visualisation. The source drawing is marked "not to scale". Verify dimensions at site. Structural and MEP design must be done by qualified engineers.
