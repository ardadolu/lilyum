// Lilyum modül paketi: f-* (1 modül). tools/paketle.py ile üretildi.

// ---- f-gif.js ----
;// Küçük GIF kodlayıcı (6×6×6 renk küpü + gri tonlar, LZW). Fotoğraflardan hareketli GIF yapmak için.
(() => {
  function palette(){ const p = []; for (let r = 0; r < 6; r++) for (let g = 0; g < 6; g++) for (let b = 0; b < 6; b++) p.push([r * 51, g * 51, b * 51]); for (let i = 0; i < 40; i++) { const v = Math.round(i * 255 / 39); p.push([v, v, v]); } return p; }
  const PAL = palette();
  const idx = (r, g, b) => { if (Math.abs(r - g) < 10 && Math.abs(g - b) < 10) return 216 + Math.round(r * 39 / 255); return Math.round(r / 51) * 36 + Math.round(g / 51) * 6 + Math.round(b / 51); };
  function lzw(pixels, minCode){ const out = []; let cur = 0, bits = 0; const emit = (code, size) => { cur |= code << bits; bits += size; while (bits >= 8) { out.push(cur & 255); cur >>= 8; bits -= 8; } };
    const clear = 1 << minCode, eoi = clear + 1; let size = minCode + 1, dict = new Map(), next = eoi + 1; emit(clear, size); let w = String(pixels[0]);
    for (let i = 1; i < pixels.length; i++) { const k = pixels[i], wk = w + ',' + k; if (dict.has(wk)) { w = wk; continue; } emit(w.includes(',') ? dict.get(w) : +w, size); if (next < 4096) { dict.set(wk, next++); if (next > (1 << size) && size < 12) size++; } else { emit(clear, size); dict = new Map(); next = eoi + 1; size = minCode + 1; } w = String(k); }
    emit(w.includes(',') ? dict.get(w) : +w, size); emit(eoi, size); if (bits > 0) out.push(cur & 255); return out; }
  function encode(frames, W, H, delayCs = 50){ const b = []; const s = str => { for (const c of str) b.push(c.charCodeAt(0)); }, w16 = v => b.push(v & 255, v >> 8 & 255);
    s('GIF89a'); w16(W); w16(H); b.push(0xF7, 0, 0); for (let i = 0; i < 256; i++) { const c = PAL[i] || [0, 0, 0]; b.push(c[0], c[1], c[2]); }
    b.push(0x21, 0xFF, 11); s('NETSCAPE2.0'); b.push(3, 1, 0, 0, 0);
    frames.forEach(data => { b.push(0x21, 0xF9, 4, 0, delayCs & 255, delayCs >> 8, 0, 0); b.push(0x2C); w16(0); w16(0); w16(W); w16(H); b.push(0);
      const px = new Array(W * H); for (let i = 0; i < W * H; i++) px[i] = idx(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]); b.push(8); const d = lzw(px, 8); for (let i = 0; i < d.length; i += 255) { const ch = d.slice(i, i + 255); b.push(ch.length, ...ch); } b.push(0); });
    b.push(0x3B); return new Blob([new Uint8Array(b)], { type:'image/gif' }); }
  LILY.register('f-gif', { encode });
})();

