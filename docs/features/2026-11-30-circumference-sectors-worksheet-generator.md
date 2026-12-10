# CIRCUMFERENCE AND SECTORS — WORKSHEET GENERATOR

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-30. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-30): CIRCUMFERENCE AND SECTORS — WORKSHEET GENERATOR.**
`worksheet-creators/stage-4/measurement-space/circumference-of-a-circle.html` (single file, no `?v=`), built on the Area of a
Circle generator's frame (bands, level tick-chips, π as a RENDER setting — exact / 3.14 / 3 / calculator — fill-in steps,
estimate first, measured A4 packing, Your turn, answer key with working). Under **MA4-LEN-C-01** idea `circles`: toolLinks
"Worksheet maker" row, `MMT_TOOL_FAMILIES` entry (so it sits in the Circumference tool's row dropdown on Resources by Stage
and on the homepage row), homepage mini card, and the first live row of the tool's Tools menu (Student Quiz still greyed).
* Sections: A Parts of a circle (three lettered parts from radius/chord/arc/sector/segment/tangent + centre or diameter, in
  three fixed slots at 50°/145°/270°; word bank toggle; a radius ↔ diameter line) · B C ÷ d is always π (four measured objects,
  ~1% measurement noise) · C From the diameter · D From the radius · E Arc length · F Perimeter of semicircles, quadrants,
  ¾ circles (Medium) and sectors with θ (Spicy) = curved part + straight edges · G Work backwards (whole d; r from Medium) ·
  H Spot the mistake (radius as diameter, πr², doubled d, semicircle without its diameter, quadrant with one radius) ·
  I In context (wheels, ponds, clocks, garden beds, turns → metres) · J Composite (running track, rectangle + semicircle; off) ·
  K Fluency (off). Every answer is c + kπ through `val(c, k, o)`.
* Diagrams: what is measured is drawn THICK — the curved part purple, straight edges dark (`s.em` "arc" | "perim"); joins
  in composites are dotted. A radius that ends on the rim is labelled BEYOND the rim (`beyond()`, `o.sideLab` reserves room
  on the right only), because a label along the radius sat on the thick rim.
* Verified (Playwright): 3,400 questions over every level × π mode × spacing × answer space with every key answer
  re-derived independently, nothing past a page or wider than its card, no answers on student pages, PDF pages = preview.
  Test hook `window.__WS__` (also `partsSVG`, `geoSVG`).
