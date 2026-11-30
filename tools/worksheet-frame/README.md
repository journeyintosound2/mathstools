# Worksheet frame

This is the shared frame for the single-page worksheet generators. They all follow the Area of a Trapezium generator (`worksheet-creators/stage-4/measurement-space/area-of-a-trapezium.html`). See CLAUDE.md, "WORKSHEET CREATOR UPGRADE AUDIT (2026-11-30)".

```
python3 rebuild.py                      # rebuild every page in MAP into this repo
python3 rebuild.py <repo root> name …   # only some of them, or into another copy
```

- `frame.css` holds the reference CSS. It adds gap boxes, tables and a phone rule.
- `frame.js` defines `WSFrame(cfg)`. It handles:
  - the level tick-chips and quick sets;
  - the lettered type cards, with their switch, "e.g." line, "How many" box and total pill;
  - measure-and-pack onto 196 × 281 mm pages;
  - the worked example strip on page 1;
  - "Your turn" on any page with room left;
  - the green answer key (off by default) and `fitPass`;
  - the phone zoom of the preview, which leaves print alone.
- `head.html` holds the PWA tags and the one Cloudflare line.
- `build.py src/x.html <out>` inlines the frame into a page. It makes the PWA paths relative to the page's depth and checks there is exactly one Cloudflare line.
- `src/<name>.html` is each page's own code: its `WSFrame({...})` config, types and cards.
  - A page with `/*@CORE@*/` gets `src/_<core>_core.js` put in at that marker. The core is the earlier creator's generator code, kept verbatim.
  - The `(dest, core)` pair for each page is listed in `rebuild.py`'s MAP.

**Edit `src/` or the frame, never the built page.** Then run `rebuild.py` and `node tools/build-pwa.mjs`.

The whole-topic creators (130 pages) have their own frame in `tools/whole-topic-worksheets/frame/`. Its control panel and paper follow the same standard.
