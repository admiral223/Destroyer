// Lettering helper: a 5x8 pixel font that draws labels and printed text into DataTextures.
function lettering404(THREE) {
  const L = {};
  const S = (c) => new THREE.Color(c).convertLinearToSRGB();
  // Print texture: draw(set, rect, disc, n) where set(x, y, hex) paints pixel x,y (0..size-1, y down); returns a DataTexture.
  L.paint = function (size, bg, draw) {
    const n = size || 256, d = new Uint8Array(n * n * 4), b = S(bg == null ? 0xffffff : bg);
    for (let i = 0; i < n * n; i++) { d[i * 4] = b.r * 255; d[i * 4 + 1] = b.g * 255; d[i * 4 + 2] = b.b * 255; d[i * 4 + 3] = 255; }
    const tmp = new THREE.Color();
    const set = (x, y, hex) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= n || y >= n) return; tmp.set(hex).convertLinearToSRGB(); const i = ((n - 1 - y) * n + x) * 4; d[i] = tmp.r * 255; d[i + 1] = tmp.g * 255; d[i + 2] = tmp.b * 255; };
    const rect = (x0, y0, x1, y1, hex) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) set(x, y, hex); };
    const disc = (cx, cy, r, hex) => { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) set(x, y, hex); };
    draw(set, rect, disc, n);
    const t = new THREE.DataTexture(d, n, n); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  };
  // Font: A-Z, a-z, 0-9 and common signs; one glyph = 8 rows of 5 dots, row 7 = descenders.
  const FONT_KEYS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;!?-+/\'"()&%#@$*=_<>[]°';
  const FONT_ROWS = '00000000>AAOAAA0NAANAAN0>A@@@A>0NAAAAAN0O@@N@@O0O@@N@@@0>A@GAA?0AAAOAAA0>44444>072222B<0ABDHDBA0@@@@@@O0AKEEAAA0AAIECAA0>AAAAA>0NAAN@@@0>AAAEB=0NAANDBA0?@@>11N0O4444440AAAAAA>0AAAAA:40AAAEEE:0AA:4:AA0AA:44440O1248@O000>1?A?0@@FIAAN000>@@A>011=CAA?000>AO@>0698L888000?AA?1>@@FIAAA040<444>0206222B<@@BDHDB0<44444>000JEEEE000FIAAA000>AAA>000NAAN@@00?AA?1100FI@@@000>@>1N088L8896000AAAC=000AAA:4000AAEE:000A:4:A000AAA?1>00O248O0>ACEIA>04<4444>0>A1248O0O2421A>026:BO220O@N11A>068@NAA>0O1248880>AA>AA>0>AA?12<000000<<000000<<80<<0<<000<<0<<8044444040>A124040000O0000044O440011248@@044800000::0000002488842084222480<BD8EB=0HI248C30::O:O::0>AGEG@>04?D>5N4004E>E40000O0O000000000O0248@842084212480>88888>0>22222>0<BB<0000';
  const glyphAt = (ch) => { let i = FONT_KEYS.indexOf(ch); if (i < 0) i = FONT_KEYS.indexOf(ch.toUpperCase()); return i; };  // -1: not in the font (other scripts), drawn by hand
  // Width in pixels of text drawn at `dot` pixels per font dot with `spacing` dots between letters.
  L.textWidth = function (text, dot, spacing) { const d = Math.max(1, Math.round(dot || 2)), s = spacing == null ? 1 : spacing, n = String(text).length; return n ? (n * (5 + s) - s) * d : 0; };
  // Draw text with `set` (the first argument of an L.paint callback); x, y = top-left in pixels, y runs downward. Returns the width.
  L.text = function (set, text, x, y, dot, hex, o) {
    o = o || {}; const d = Math.max(1, Math.round(dot || 2)), s = o.spacing == null ? 1 : o.spacing, w = o.bold ? 2 * d : d;
    let cx = Math.round(x); const cy = Math.round(y);
    for (const ch of String(text)) {
      const g = glyphAt(ch);
      for (let r = 0; g >= 0 && r < 8; r++) {
        const bits = FONT_ROWS.charCodeAt(g * 8 + r) - 48;
        for (let c = 0; c < 5; c++) if (bits & (16 >> c)) for (let dy = 0; dy < d; dy++) for (let dx = 0; dx < w; dx++) set(cx + c * d + dx, cy + r * d + dy, hex);
      }
      cx += (5 + s) * d;
    }
    return cx - Math.round(x) - s * d;
  };
  // A label texture: one line or an array of lines, centered (or align: 'left'), largest dot size that fits unless `dot` is given.
  L.label = function (lines, o) {
    o = o || {}; const ls = Array.isArray(lines) ? lines.map(String) : String(lines).split('\n');
    const longest = Math.max(1, ...ls.map((t) => t.length));
    const fit = (m) => Math.floor(Math.min((m * 0.9) / (longest * 6), (m * 0.9) / (ls.length * 10)));
    const n = o.size || (fit(256) >= 3 ? 256 : 512);  // long text: 512, so each font dot stays at least 3 pixels
    const dot = o.dot || Math.max(1, fit(n));
    const lh = 10 * dot, total = ls.length * lh - 2 * dot;
    return L.paint(n, o.bg == null ? 0xffffff : o.bg, (set) => {
      let y = Math.floor((n - total) / 2);
      for (const t of ls) {
        const w = L.textWidth(t, dot, o.spacing);
        L.text(set, t, o.align === 'left' ? Math.floor(n * 0.05) : Math.floor((n - w) / 2), y, dot, o.color == null ? 0x111111 : o.color, o);
        y += lh;
      }
    });
  };
  return L;
}
