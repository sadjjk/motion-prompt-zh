// Motion Prompt runtime: a tiny registry. Each pack file calls MotionPrompt.pack(id, factory),
// and chunked builds call MotionPrompt.chunk(id, factory) to merge cells incrementally.
// The factory returns { width, height, cycle, cells, fonts? } where
//   cells[i](ctx, width, height, u)  draws element i at time u (seconds, 0 <= u < cycle).
// Every cell is a pure function of u, so the same code plays in a browser and renders frame by frame.
(function (g) {
  const packs = {};
  const fontLoads = {};
  g.MotionPrompt = {
    packs,
    pack(id, factory) {
      const p = factory();
      p.id = id;
      packs[id] = p;
      return p;
    },
    chunk(id, factory) {
      const part = factory();
      let p = packs[id];
      if (!p) {
        p = { id, width: part.width, height: part.height, cycle: part.cycle, cells: [], fonts: part.fonts || [] };
        packs[id] = p;
      }
      const src = part.cells || [];
      for (let i = 0; i < src.length; i++) if (src[i]) p.cells[i] = src[i];
      return p;
    },
    // Load the web fonts a pack declares (fonts: [{ family, url }]) once per pack before drawing.
    loadFonts(p, base) {
      const key = p && p.id;
      if (key && fontLoads[key]) return fontLoads[key];
      const task = (async () => {
        for (const f of (p && p.fonts) || []) {
          const face = new FontFace(f.family, `url(${new URL(f.url, base || document.baseURI)})`);
          document.fonts.add(await face.load());
        }
      })();
      if (key) fontLoads[key] = task;
      return task;
    },
  };
})(window);
