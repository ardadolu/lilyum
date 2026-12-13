// Fotoğraf Stüdyosu: 20 filtre, 8 çerçeve, çıkartma, yazı stilleri, bulanıklaştırma fırçası, kırpma oranları, önce/sonra. Tam kalite (asıl çözünürlükte, en fazla 4096 px) dışa aktarılır. Mevcut düzenleyici aynen yerinde.
(() => {
  const F = { yok:'none', canli:'saturate(1.45) contrast(1.08)', sicak:'sepia(.25) saturate(1.3) hue-rotate(-8deg)', soguk:'saturate(1.1) hue-rotate(12deg) brightness(1.03)', siyahbeyaz:'grayscale(1) contrast(1.1)', sepya:'sepia(.85)', soluk:'saturate(.65) contrast(.9) brightness(1.08)',
    vintage:'sepia(.4) contrast(.9) saturate(.8) brightness(1.05)', parlak:'brightness(1.18) contrast(1.05)', karanlik:'brightness(.85) contrast(1.2)', pembe:'sepia(.2) saturate(1.4) hue-rotate(-25deg)', lavanta:'hue-rotate(25deg) saturate(.9) brightness(1.05)', yaz:'saturate(1.6) brightness(1.08) hue-rotate(-5deg)',
    kis:'saturate(.7) hue-rotate(20deg) brightness(1.1)', sinema:'contrast(1.3) saturate(.85) brightness(.95)', ruya:'blur(1px) brightness(1.12) saturate(1.2)', neon:'saturate(2) contrast(1.2) hue-rotate(15deg)', film:'contrast(1.1) sepia(.15) saturate(.9)', altin:'sepia(.5) saturate(1.6) brightness(1.05)', gece:'brightness(.75) contrast(1.3) hue-rotate(200deg) saturate(.6)' };
  const FN = { yok:'Orijinal', canli:'Canlı', sicak:'Sıcak', soguk:'Soğuk', siyahbeyaz:'Siyah-beyaz', sepya:'Sepya', soluk:'Soluk', vintage:'Vintage', parlak:'Parlak', karanlik:'Karanlık', pembe:'Pembe', lavanta:'Lavanta', yaz:'Yaz', kis:'Kış', sinema:'Sinema', ruya:'Rüya', neon:'Neon', film:'Film', altin:'Altın', gece:'Gece' };
  const FR = ['yok', 'beyaz', 'polaroid', 'kalp', 'yuvarlak', 'film', 'altin', 'pembe'];
  const TS2 = [['Klasik', '800 {s}px system-ui', '#fff', true], ['El yazısı', '700 {s}px "Dancing Script", cursive', '#fff', true], ['Daktilo', '600 {s}px "Courier New", monospace', '#111', false], ['Neon', '800 {s}px system-ui', '#ff6aa8', 'glow'], ['Kutu', '800 {s}px system-ui', '#111', 'box'], ['Gölgeli', '900 {s}px Georgia, serif', '#ffd23f', true]];
  function open(src, opt = {}){
    openPage('🎨 Fotoğraf Stüdyosu', async body => {
      if (!src) { body.innerHTML = '<label class="btn pink full">🖼️ Fotoğraf seç<input type="file" id="psF" accept="image/*" hidden></label>'; $('#psF', body).onchange = e => { if (e.target.files[0]) open(e.target.files[0], opt); }; return; }
      const img = await new Promise((r, j) => { const im = new Image(); im.onload = () => r(im); im.onerror = j; im.src = src instanceof Blob ? URL.createObjectURL(src) : src; });
      const st = { f:'yok', fr:'yok', crop:null, items:[], blur:[], tool:'f', ts:0, before:false };
      body.innerHTML = `<div class="ps-wrap"><canvas id="psC"></canvas><div class="ps-ba" id="psBA"></div></div><div class="seg ps-tabs" id="psT">${[['f', 'Filtre'], ['fr', 'Çerçeve'], ['st', 'Çıkartma'], ['tx', 'Yazı'], ['bl', 'Bulanık'], ['cr', 'Kırp']].map(([k, n], i) => `<button data-t="${k}" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div><div id="psO" class="ps-opts"></div>
        <div class="row2" style="margin-top:10px"><button class="btn sec" id="psBf">⇆ Önce/Sonra</button><button class="btn ghost" id="psU">↶ Geri al</button></div><div class="row2" style="margin-top:6px"><button class="btn pink" id="psS">Sohbete gönder</button><button class="btn sec" id="psD">Kaydet</button></div>`;
      const cv = $('#psC', body), x = cv.getContext('2d'), MAXP = 1100, sc = Math.min(1, MAXP / Math.max(img.width, img.height)); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
      const area = () => st.crop || [0, 0, img.width, img.height];
      const render = (ctx, W, H, k, raw) => { const [sx, sy, sw, sh] = area(); ctx.save(); ctx.clearRect(0, 0, W, H); if (!raw) ctx.filter = F[st.f]; ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H); ctx.filter = 'none';
        if (!raw) { st.blur.forEach(([bx, by, br]) => { ctx.save(); ctx.beginPath(); ctx.arc(bx * W, by * H, br * W, 0, 7); ctx.clip(); ctx.filter = `blur(${Math.max(4, W / 60)}px) ${F[st.f]}`; ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H); ctx.restore(); });
          frame(ctx, W, H); st.items.forEach(it => { ctx.save(); ctx.translate(it.x * W, it.y * H); if (it.e) { ctx.font = `${it.s * W}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(it.e, 0, 0); } else { const [, fnt, col, eff] = TS2[it.ts], size = it.s * W; ctx.font = fnt.replace('{s}', size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            if (eff === 'box') { const w = ctx.measureText(it.t).width; ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2 - size * .3, -size * .7, w + size * .6, size * 1.4); } if (eff === 'glow') { ctx.shadowColor = col; ctx.shadowBlur = size * .6; } else if (eff === true) { ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = size * .2; } ctx.fillStyle = col; ctx.fillText(it.t, 0, 0); } ctx.restore(); }); }
        ctx.restore(); };
      const frame = (ctx, W, H) => { const m = W * .04; switch (st.fr) {
        case 'beyaz': ctx.strokeStyle = '#fff'; ctx.lineWidth = m * 2; ctx.strokeRect(0, 0, W, H); break;
        case 'polaroid': ctx.fillStyle = '#fafafa'; ctx.fillRect(0, 0, W, m); ctx.fillRect(0, 0, m, H); ctx.fillRect(W - m, 0, m, H); ctx.fillRect(0, H - m * 4, W, m * 4); break;
        case 'kalp': ctx.save(); ctx.globalCompositeOperation = 'destination-in'; ctx.beginPath(); const s2 = Math.min(W, H) / 32; ctx.translate(W / 2, H / 2 - s2 * 2); ctx.moveTo(0, s2 * 14); ctx.bezierCurveTo(-s2 * 22, 0, -s2 * 12, -s2 * 16, 0, -s2 * 6); ctx.bezierCurveTo(s2 * 12, -s2 * 16, s2 * 22, 0, 0, s2 * 14); ctx.fill(); ctx.restore(); break;
        case 'yuvarlak': ctx.save(); ctx.globalCompositeOperation = 'destination-in'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(m, m, W - 2 * m, H - 2 * m, W * .08) : ctx.rect(m, m, W - 2 * m, H - 2 * m); ctx.fill(); ctx.restore(); break;
        case 'film': ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, m * 1.6); ctx.fillRect(0, H - m * 1.6, W, m * 1.6); ctx.fillStyle = '#eee'; for (let i = m; i < W; i += m * 2) { ctx.fillRect(i, m * .4, m * .9, m * .8); ctx.fillRect(i, H - m * 1.2, m * .9, m * .8); } break;
        case 'altin': ctx.strokeStyle = '#d4a514'; ctx.lineWidth = m; ctx.strokeRect(m / 2, m / 2, W - m, H - m); ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = m * .2; ctx.strokeRect(m * 1.3, m * 1.3, W - m * 2.6, H - m * 2.6); break;
        case 'pembe': ctx.strokeStyle = '#ff8db0'; ctx.lineWidth = m * 2; ctx.strokeRect(0, 0, W, H); ctx.font = `${m * 1.6}px serif`; for (let i = 0; i < 4; i++) ctx.fillText('💗', [m * .2, W - m * 1.8][i % 2], [m * 1.6, H - m * .3][i >> 1]); break; } };
      const draw = () => { if (st.crop) { const [, , sw, sh] = st.crop, s3 = Math.min(1, MAXP / Math.max(sw, sh)); cv.width = Math.round(sw * s3); cv.height = Math.round(sh * s3); } render(x, cv.width, cv.height, 1, st.before); };
      const opts = () => { const O = $('#psO', body);
        if (st.tool === 'f') O.innerHTML = Object.keys(F).map(k => `<button data-f="${k}" class="${st.f === k ? 'on' : ''}">${FN[k]}</button>`).join('');
        if (st.tool === 'fr') O.innerHTML = FR.map(k => `<button data-fr="${k}" class="${st.fr === k ? 'on' : ''}">${{ yok:'Yok', beyaz:'Beyaz', polaroid:'Polaroid', kalp:'Kalp', yuvarlak:'Yuvarlak', film:'Film şeridi', altin:'Altın', pembe:'Pembe kalpli' }[k]}</button>`).join('');
        if (st.tool === 'st') O.innerHTML = ['💖', '🌸', '✨', '🌙', '☀️', '🦋', '🎀', '👑', '😍', '🔥', '💋', '🌈', '⭐', '🐱', '🍓', '💐'].map(e => `<button data-e="${e}" style="font-size:24px">${e}</button>`).join('') + '<p class="mut small" style="width:100%">Çıkartmaya dokun, sonra fotoğrafta yerine dokun.</p>';
        if (st.tool === 'tx') O.innerHTML = TS2.map(([n], i) => `<button data-ts="${i}" class="${st.ts === i ? 'on' : ''}">${n}</button>`).join('') + '<input id="psTx" maxlength="40" placeholder="Yazı yaz, sonra fotoğrafa dokun" style="width:100%;margin-top:6px">';
        if (st.tool === 'bl') O.innerHTML = '<p class="mut small">Bulanıklaştırmak istediğin yere dokun (yüz, plaka…).</p>';
        if (st.tool === 'cr') O.innerHTML = [['Asıl', 0], ['1:1', 1], ['4:5', .8], ['9:16', 9 / 16], ['16:9', 16 / 9], ['3:4', .75]].map(([n, r]) => `<button data-cr="${r}">${n}</button>`).join(''); };
      let pendE = null;
      $('#psT', body).onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; st.tool = b.dataset.t; $$('#psT button', body).forEach(y => y.classList.toggle('on', y === b)); opts(); };
      $('#psO', body).onclick = e => { const t = e.target;
        const f = t.closest('[data-f]'); if (f) { st.f = f.dataset.f; opts(); draw(); }
        const fr = t.closest('[data-fr]'); if (fr) { st.fr = fr.dataset.fr; opts(); draw(); }
        const em = t.closest('[data-e]'); if (em) { pendE = em.dataset.e; toast('Fotoğrafta yerine dokun'); }
        const ts = t.closest('[data-ts]'); if (ts) { st.ts = +ts.dataset.ts; opts(); }
        const cr = t.closest('[data-cr]'); if (cr) { const r = +cr.dataset.cr; if (!r) st.crop = null; else { let w = img.width, h = w / r; if (h > img.height) { h = img.height; w = h * r; } st.crop = [(img.width - w) / 2, (img.height - h) / 2, w, h]; } draw(); } };
      cv.onclick = e => { const rc = cv.getBoundingClientRect(), px = (e.clientX - rc.left) / rc.width, py = (e.clientY - rc.top) / rc.height;
        if (st.tool === 'st' && pendE) { st.items.push({ e:pendE, x:px, y:py, s:.12 }); draw(); return; }
        if (st.tool === 'tx') { const v = ($('#psTx', body) || {}).value; if (v && v.trim()) { st.items.push({ t:v.trim(), x:px, y:py, s:.07, ts:st.ts }); $('#psTx', body).value = ''; draw(); } else toast('Önce yazıyı yaz'); return; }
        if (st.tool === 'bl') { st.blur.push([px, py, .07]); draw(); } };
      $('#psU', body).onclick = () => { if (st.items.length && (st.tool === 'st' || st.tool === 'tx')) st.items.pop(); else if (st.blur.length && st.tool === 'bl') st.blur.pop(); else if (st.items.length) st.items.pop(); else st.blur.pop(); draw(); };
      $('#psBf', body).onpointerdown = () => { st.before = true; draw(); }; $('#psBf', body).onpointerup = $('#psBf', body).onpointerleave = () => { st.before = false; draw(); };
      const exportBlob = () => new Promise(res => { const [, , sw, sh] = area(), k = Math.min(1, 4096 / Math.max(sw, sh)), c = document.createElement('canvas'); c.width = Math.round(sw * k); c.height = Math.round(sh * k); const cx = c.getContext('2d'); if (st.fr === 'kalp' || st.fr === 'yuvarlak') { cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); } render(cx, c.width, c.height, 1, false); c.toBlob(b => res(b), 'image/jpeg', .95); });
      $('#psS', body).onclick = async () => { const b = await exportBlob(); if (opt.onDone) { opt.onDone(new File([b], 'foto.jpg', { type:'image/jpeg' })); return; } toast('Gönderiliyor…', 20000); sendImageFile(new File([b], 'foto.jpg', { type:'image/jpeg' })); };
      $('#psD', body).onclick = async () => { const b = await exportBlob(); saveMedia(URL.createObjectURL(b), 'lilyum-studyo'); };
      opts(); draw();
    });
  }
  LILY.register('p-studyo', { open, FILTERS:F });
})();
