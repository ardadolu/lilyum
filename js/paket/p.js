// Lilyum modül paketi: p-* (4 modül). tools/paketle.py ile üretildi.

// ---- p-anlik.js ----
;// 1 Saniye Her Gün (günlük 1 sn video, hepsini art arda izle), Aynı Poz Her Ay (aylık poz karşılaştırma), "Şu an ne yapıyorsun?" (anlık fotoğraf isteği, 2 dk), Anı Kartı Paylaş.
(() => {
  const day = () => ymd(new Date(now())), month = () => day().slice(0, 7);
  function birsaniye(){ openPage('🎥 1 Saniye Her Gün', (body, onClean) => { const ref = R('birsaniye'); let d = {};
    const draw = () => { const ds = Object.keys(d).sort(), mine = (d[day()] || {})[ME];
      body.innerHTML = `<p class="mut small">Her gün 1 saniyelik bir an kaydet; zamanla ikinizin yılı küçük bir film olur.</p>${mine ? '<p class="center">✅ Bugünün saniyesi kaydedildi</p>' : '<label class="btn pink full">🎥 Bugünün 1 saniyesi (video çek)<input type="file" id="bsF" accept="video/*" capture="environment" hidden></label>'}
        <button class="btn sec full" id="bsPlay" style="margin-top:8px">▶ Hepsini art arda izle (${ds.length} gün)</button><div class="ar-grid" style="margin-top:10px">${ds.slice().reverse().slice(0, 30).map(k => ['arda', 'yagmur'].filter(u => (d[k] || {})[u]).map(u => `<button class="ar-it" data-v="${esc(d[k][u].u)}"><img src="${esc(cldPoster(d[k][u].u, 200))}" alt=""><i class="ar-d">${+k.slice(8)}</i><i class="ar-by">${esc(nameOf(u)[0])}</i></button>`).join('')).join('')}</div>`;
      const f = $('#bsF', body); if (f) f.onchange = async e => { const v = e.target.files[0]; if (!v) return; toast('Yükleniyor…', 60000); try { const u = await cloudUpload(v, 'video'); ref.child(`${day()}/${ME}`).set({ u:u.replace('/video/upload/', '/video/upload/du_1.2/'), ts:TS }); toast('✅ Kaydedildi'); } catch(err) { toast('Yüklenemedi'); } };
      $('#bsPlay', body).onclick = () => { const list = Object.keys(d).sort().flatMap(k => ['arda', 'yagmur'].filter(u => (d[k] || {})[u]).map(u => d[k][u].u)); if (!list.length) return; let i = 0; const lb = $('#lightbox'), vid = $('#lightbox video'), img = $('#lightbox img'); img.style.display = 'none'; vid.style.display = ''; lb.classList.add('show');
        const next = () => { if (i >= list.length || !lb.classList.contains('show')) return; vid.src = list[i++]; vid.play().catch(() => {}); }; vid.onended = next; next(); }; };
    body.onclick = e => { const v = e.target.closest('[data-v]'); if (v) openVideo(v.dataset.v); };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }
  function aynipoz(){ openPage('🤳 Aynı Poz, Her Ay', (body, onClean) => { const ref = R('aynipoz'); let d = {};
    const draw = () => { const ms = Object.keys(d).sort().reverse(), cur = d[month()] || {};
      body.innerHTML = `<p class="mut small">Her ay aynı pozu verin; yan yana görün, aylar içinde nasıl değiştiğinizi izleyin.</p>${cur.pose ? `<div class="dq-card"><small>Bu ayın pozu</small><p>${esc(cur.pose)}</p></div>` : `<div class="row2"><input id="apP" maxlength="60" placeholder="Bu ayın pozu (ör. Kalp yapan eller)"><button class="btn sec" id="apOk">Belirle</button></div>`}
        ${cur.pose && !(cur[ME]) ? '<label class="btn pink full" style="margin-top:8px">📸 Pozumu çek<input type="file" id="apF" accept="image/*" capture="user" hidden></label>' : ''}
        ${ms.map(m => { const x = d[m] || {}; return `<div class="card"><small class="mut">${esc(m)} · ${esc(x.pose || '')}</small><div class="ap-row">${['arda', 'yagmur'].map(u => x[u] ? `<button data-img="${esc(x[u])}"><img src="${esc(cldThumb(x[u], 400))}" alt=""><small>${esc(nameOf(u))}</small></button>` : `<span class="mut small">${esc(nameOf(u))} bekleniyor</span>`).join('')}</div></div>`; }).join('')}`;
      const ok = $('#apOk', body); if (ok) ok.onclick = () => { const v = $('#apP', body).value.trim(); if (v) ref.child(month() + '/pose').set(v.slice(0, 60)); };
      const f = $('#apF', body); if (f) f.onchange = async e => { if (!e.target.files[0]) return; toast('Yükleniyor…', 30000); try { const u = await cloudUpload(await shrinkImage(e.target.files[0])); ref.child(`${month()}/${ME}`).set(u); toast('✅'); pushTo(PARTNER, { title:'🤳 Aynı poz', body:`${nameOf(ME)} bu ayın pozunu çekti`, tag:'cift', url:'./' }); } catch(err) { toast('Yüklenemedi'); } }; };
    body.onclick = e => { const i = e.target.closest('[data-img]'); if (i) showImg(i.dataset.img); };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }
  function anlik(){ openPage('📲 Şu An Ne Yapıyorsun?', (body, onClean) => { const ref = R('anlik'); let d = {}, tm = null;
    const draw = () => { const req = d.req || {}, live = req.to === ME && req.until > now() && !req.img, mineReq = req.by === ME && req.until > now() && !req.img;
      body.innerHTML = `${live ? `<div class="dq-card"><small>⏱️ ${Math.ceil((req.until - now()) / 1000)} sn</small><p>${esc(nameOf(req.by))} şu an ne yaptığını görmek istiyor!</p></div><label class="btn pink full">📸 Hemen çek (galeri yok)<input type="file" id="anF" accept="image/*" capture="environment" hidden></label>`
        : mineReq ? `<p class="center">⏳ ${esc(nameOf(PARTNER))}'dan anlık fotoğraf bekleniyor… ${Math.ceil((req.until - now()) / 1000)} sn</p>` : '<button class="btn pink full" id="anAsk">📲 "Şu an ne yapıyorsun?" diye sor</button><p class="mut small center">Ona bildirim gider; 2 dakika içinde kamerayla anlık fotoğraf çekmesi gerekir.</p>'}
        ${Object.values(d.hist || {}).sort((a, b) => b.ts - a.ts).slice(0, 12).map(x => `<div class="card"><img class="ar-bigimg" src="${esc(cldThumb(x.img, 800))}" alt="" data-img="${esc(x.img)}"><small class="mut">${esc(nameOf(x.by))} · ${fmtDate(new Date(x.ts))} ${fmtTime(x.ts)}${x.late ? ' · geç' : ''}</small></div>`).join('')}`;
      const a = $('#anAsk', body); if (a) a.onclick = () => { ref.child('req').set({ by:ME, to:PARTNER, until:now() + 120000, ts:TS }); pushTo(PARTNER, { title:'📲 Şu an ne yapıyorsun?', body:`${nameOf(ME)} görmek istiyor — 2 dakikan var!`, tag:'anlik', url:'./' }, { force:true, urgency:'high' }); };
      const f = $('#anF', body); if (f) f.onchange = async e => { if (!e.target.files[0]) return; toast('Gönderiliyor…', 30000); try { const u = await cloudUpload(await shrinkImage(e.target.files[0])), late = now() > req.until; await ref.child('req/img').set(u); await ref.child('hist').push({ by:ME, img:u, ts:TS, late }); toast('✅ Gönderildi'); pushTo(PARTNER, { title:'📲 Anlık fotoğraf', body:`${nameOf(ME)} cevap verdi`, tag:'anlik', url:'./' }); } catch(err) { toast('Yüklenemedi'); } }; };
    body.onclick = e => { const i = e.target.closest('[data-img]'); if (i) showImg(i.dataset.img); };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); tm = setInterval(() => { if ((d.req || {}).until > now()) draw(); }, 1000); onClean(() => { ref.off('value', cb); clearInterval(tm); }); }); }
  function anikart(){ loadMod('c-bulusma').then(() => { openPage('🖼️ Anı Kartı', body => { body.innerHTML = '<p class="mut small">Anı albümünden ya da galeriden 1–4 fotoğraf seç; başlıklı, paylaşılabilir bir anı kartı oluşur.</p><button class="btn pink full" id="akGo">Fotoğrafları seç</button>'; $('#akGo', body).onclick = () => { MODS['c-bulusma'] && R('bulusma').once('value').then(() => { const m = MODS['c-bulusma']; m.open(); setTimeout(() => { const t = document.querySelector('[data-k="kart"]'); if (t) t.click(); }, 400); }); }; }); }); }
  LILY.register('p-anlik', { birsaniye, aynipoz, anlik, anikart });
})();


// ---- p-araclar.js ----
;// Fotoğraf araçları: 10 kolaj düzeni, fotoğraflardan GIF, bumerang (ileri-geri video), fotoğraf kabini (4 poz şerit).
(() => {
  const loadImgs = fs => Promise.all(fs.map(f => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = URL.createObjectURL(f); })));
  const cover = (x, im, cx, cy, cw, ch, rad = 0) => { const s = Math.max(cw / im.width, ch / im.height), sw = cw / s, sh = ch / s; x.save(); x.beginPath(); x.roundRect ? x.roundRect(cx, cy, cw, ch, rad) : x.rect(cx, cy, cw, ch); x.clip(); x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, cx, cy, cw, ch); x.restore(); };
  const out = (body, blob, name, type = 'image') => { const u = URL.createObjectURL(blob); body.querySelector('#paOut').innerHTML = `${type === 'video' ? `<video src="${u}" autoplay loop muted playsinline style="width:100%;border-radius:14px"></video>` : `<img src="${u}" alt="" style="width:100%;border-radius:14px">`}<div class="row2" style="margin-top:8px"><button class="btn pink" id="paS">Sohbete gönder</button><button class="btn sec" id="paD">Kaydet</button></div>`;
    $('#paS', body).onclick = () => { const f = new File([blob], name, { type:blob.type }); if (type === 'video') sendVideoFile(f); else sendImageFile(f); }; $('#paD', body).onclick = () => saveMedia(u, name.split('.')[0]); };
  // 10 kolaj düzeni: [x,y,w,h] oranları
  const LAY = { 'İkili dikey':[[0, 0, 1, .5], [0, .5, 1, .5]], 'İkili yan':[[0, 0, .5, 1], [.5, 0, .5, 1]], 'Üçlü sütun':[[0, 0, 1 / 3, 1], [1 / 3, 0, 1 / 3, 1], [2 / 3, 0, 1 / 3, 1]], 'Büyük + 2':[[0, 0, 1, .6], [0, .6, .5, .4], [.5, .6, .5, .4]], 'Yan büyük + 2':[[0, 0, .6, 1], [.6, 0, .4, .5], [.6, .5, .4, .5]],
    'Dörtlü':[[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]], 'Büyük + 3':[[0, 0, 1, .6], [0, .6, 1 / 3, .4], [1 / 3, .6, 1 / 3, .4], [2 / 3, .6, 1 / 3, .4]], 'Altılı':[[0, 0, .5, 1 / 3], [.5, 0, .5, 1 / 3], [0, 1 / 3, .5, 1 / 3], [.5, 1 / 3, .5, 1 / 3], [0, 2 / 3, .5, 1 / 3], [.5, 2 / 3, .5, 1 / 3]],
    'Dokuzlu':[...Array(9)].map((_, i) => [(i % 3) / 3, Math.floor(i / 3) / 3, 1 / 3, 1 / 3]), 'Film şeridi':[[.1, 0, .8, .25], [.1, .25, .8, .25], [.1, .5, .8, .25], [.1, .75, .8, .25]] };
  function kolaj(){ openPage('🧩 Kolaj (10 düzen)', body => { let lay = 'Dörtlü', ims = [], gap = 12, bg = '#ffffff';
    const draw = () => { body.innerHTML = `<div class="seg" style="flex-wrap:wrap">${Object.keys(LAY).map(k => `<button data-l="${esc(k)}" class="${k === lay ? 'on' : ''}">${esc(k)} (${LAY[k].length})</button>`).join('')}</div><label class="btn pink full" style="margin-top:8px">🖼️ Fotoğrafları seç (${LAY[lay].length})<input type="file" id="klF" accept="image/*" multiple hidden></label><div class="em-wax" style="margin-top:8px"><span class="mut small">Arka plan:</span>${['#ffffff', '#111111', '#ffe3ef', '#fff3c4', '#e0ecff'].map(c => `<button data-bg="${c}" style="background:${c}" class="${c === bg ? 'on' : ''}"></button>`).join('')}</div><div id="paOut"></div>`; if (ims.length) make(); };
    const make = () => { const W = 2048, H = lay === 'Film şeridi' ? 2730 : 2048, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = lay === 'Film şeridi' ? '#111' : bg; x.fillRect(0, 0, W, H);
      LAY[lay].forEach(([a, b, w, h], i) => { const im = ims[i % ims.length]; if (im) cover(x, im, a * W + gap, b * H + gap, w * W - gap * 2, h * H - gap * 2, 16); }); c.toBlob(bl => out(body, bl, 'kolaj.jpg'), 'image/jpeg', .93); };
    body.onclick = e => { const l = e.target.closest('[data-l]'); if (l) { lay = l.dataset.l; draw(); } const b = e.target.closest('[data-bg]'); if (b) { bg = b.dataset.bg; draw(); } };
    body.onchange = async e => { if (e.target.id !== 'klF') return; ims = await loadImgs([...e.target.files].slice(0, 9)); draw(); }; draw(); }); }
  function gif(){ openPage('🎞️ Fotoğraflardan GIF', body => { body.innerHTML = `<p class="mut small">2–10 fotoğraf seç; sırayla dönen hareketli bir GIF yapılır.</p><label class="btn pink full">🖼️ Fotoğrafları seç<input type="file" id="gfF" accept="image/*" multiple hidden></label><div class="seg" id="gfS" style="margin-top:8px"><button data-s="25">Hızlı</button><button data-s="50" class="on">Normal</button><button data-s="100">Yavaş</button></div><div id="paOut"></div>`;
    let sp = 50; $('#gfS', body).onclick = e => { const b = e.target.closest('[data-s]'); if (b) { sp = +b.dataset.s; $$('#gfS button', body).forEach(y => y.classList.toggle('on', y === b)); } };
    $('#gfF', body).onchange = async e => { const fs = [...e.target.files].slice(0, 10); if (fs.length < 2) { toast('En az 2 fotoğraf'); return; } toast('🎞️ GIF hazırlanıyor…', 20000); const ims = await loadImgs(fs), G = await loadMod('f-gif'), W = 480, H = 480, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      const frames = ims.map(im => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); cover(x, im, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; }); const bl = G.encode(frames, W, H, sp); toast('✅ Hazır', 1200); out(body, bl, 'lilyum.gif'); }; }); }
  async function camStream(){ return navigator.mediaDevices.getUserMedia({ video:{ facingMode:'user', width:{ ideal:1280 }, height:{ ideal:720 } }, audio:false }); }
  function bumerang(){ openPage('🔁 Bumerang', (body, onClean) => { body.innerHTML = '<div class="cam-box"><video id="bmV" autoplay playsinline muted></video></div><button class="btn pink full" id="bmGo" style="margin-top:8px">● Bumerang çek (1,5 sn)</button><div id="paOut"></div>'; let stream = null;
    camStream().then(s => { stream = s; $('#bmV', body).srcObject = s; }).catch(() => toast('Kamera izni gerekli')); onClean(() => stream && stream.getTracks().forEach(t => t.stop()));
    $('#bmGo', body).onclick = async () => { const v = $('#bmV', body); if (!v.videoWidth) return; const W = 540, H = Math.round(540 * v.videoHeight / v.videoWidth), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), frames = [];
      toast('● Çekiliyor', 1500); for (let i = 0; i < 18; i++) { x.save(); x.scale(-1, 1); x.drawImage(v, -W, 0, W, H); x.restore(); frames.push(c.toDataURL('image/jpeg', .85)); await new Promise(r => setTimeout(r, 80)); }
      const seq = frames.concat(frames.slice(1, -1).reverse()), imgs = await Promise.all(seq.map(u => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = u; })));
      const rec = new MediaRecorder(c.captureStream(30), { mimeType:MediaRecorder.isTypeSupported('video/mp4') ? 'video/mp4' : 'video/webm' }), parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data); rec.start();
      for (let loop = 0; loop < 3; loop++) for (const im of imgs) { x.drawImage(im, 0, 0, W, H); await new Promise(r => setTimeout(r, 55)); }
      rec.onstop = () => { const bl = new Blob(parts, { type:rec.mimeType }); out(body, bl, 'bumerang.' + (/mp4/.test(rec.mimeType) ? 'mp4' : 'webm'), 'video'); }; rec.stop(); }; }); }
  function kabin(){ openPage('📸 Fotoğraf Kabini', (body, onClean) => { body.innerHTML = '<div class="cam-box"><video id="kbV" autoplay playsinline muted></video><b id="kbN" class="kb-n"></b></div><button class="btn pink full" id="kbGo" style="margin-top:8px">📸 4 poz çek</button><div id="paOut"></div>'; let stream = null;
    camStream().then(s => { stream = s; $('#kbV', body).srcObject = s; }).catch(() => toast('Kamera izni gerekli')); onClean(() => stream && stream.getTracks().forEach(t => t.stop()));
    $('#kbGo', body).onclick = async () => { const v = $('#kbV', body), N = $('#kbN', body); if (!v.videoWidth) return; const shots = [];
      for (let i = 0; i < 4; i++) { for (let n = 3; n > 0; n--) { N.textContent = n; await new Promise(r => setTimeout(r, 700)); } N.textContent = '📸'; vibrate(30); const c = document.createElement('canvas'); c.width = 800; c.height = 600; const x = c.getContext('2d'), s = Math.max(800 / v.videoWidth, 600 / v.videoHeight); x.save(); x.scale(-1, 1); x.drawImage(v, -(800 + (v.videoWidth * s - 800) / 2), -(v.videoHeight * s - 600) / 2, v.videoWidth * s, v.videoHeight * s); x.restore(); shots.push(c); await new Promise(r => setTimeout(r, 400)); } N.textContent = '';
      const W = 900, H = 4 * 640 + 260, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff8f2'; x.fillRect(0, 0, W, H); shots.forEach((s2, i) => x.drawImage(s2, 50, 50 + i * 640, 800, 600));
      x.fillStyle = '#c2185b'; x.font = '700 64px "Dancing Script", cursive'; x.textAlign = 'center'; x.fillText('Lilyum 💞', W / 2, H - 120); x.font = '500 30px system-ui'; x.fillStyle = '#555'; x.fillText(fmtDate(new Date(now())), W / 2, H - 60);
      c.toBlob(bl => out(body, bl, 'kabin.jpg'), 'image/jpeg', .93); }; }); }
  LILY.register('p-araclar', { kolaj, gif, bumerang, kabin });
})();


// ---- p-studyo.js ----
;// Fotoğraf Stüdyosu: 20 filtre, 8 çerçeve, çıkartma, yazı stilleri, bulanıklaştırma fırçası, kırpma oranları, önce/sonra. Tam kalite (asıl çözünürlükte, en fazla 4096 px) dışa aktarılır. Mevcut düzenleyici aynen yerinde.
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


// ---- p-yildiz.js ----
;// Yıldız Haritası Posteri: seçilen tarih/saat ve şehirde gökyüzü (parlak yıldızlar + takımyıldız çizgileri), yerel hesapla. Poster olarak indir/gönder.
(() => {
  const ST = { Sirius:[6.752, -16.716, -1.46], Canopus:[6.399, -52.696, -.74], Arcturus:[14.261, 19.182, -.05], Vega:[18.616, 38.784, .03], Capella:[5.278, 45.998, .08], Rigel:[5.242, -8.202, .13], Procyon:[7.655, 5.225, .34], Betelgeuse:[5.919, 7.407, .5],
    Altair:[19.846, 8.868, .77], Aldebaran:[4.599, 16.509, .85], Antares:[16.49, -26.432, 1], Spica:[13.42, -11.161, 1.04], Pollux:[7.755, 28.026, 1.14], Fomalhaut:[22.961, -29.622, 1.16], Deneb:[20.69, 45.28, 1.25], Regulus:[10.139, 11.967, 1.35], Castor:[7.577, 31.888, 1.58],
    Bellatrix:[5.419, 6.35, 1.64], Elnath:[5.438, 28.608, 1.65], Alnilam:[5.604, -1.202, 1.69], Alnitak:[5.679, -1.943, 1.74], Mintaka:[5.533, -.299, 2.23], Saiph:[5.796, -9.67, 2.07], Polaris:[2.53, 89.264, 1.98], Dubhe:[11.062, 61.751, 1.79], Merak:[11.031, 56.382, 2.37],
    Phecda:[11.897, 53.695, 2.44], Megrez:[12.257, 57.033, 3.31], Alioth:[12.9, 55.96, 1.77], Mizar:[13.399, 54.925, 2.27], Alkaid:[13.792, 49.313, 1.86], Schedar:[.675, 56.537, 2.24], Caph:[.153, 59.15, 2.28], GammaCas:[.945, 60.717, 2.47], Ruchbah:[1.43, 60.235, 2.68], Segin:[1.907, 63.67, 3.37],
    Mirfak:[3.405, 49.861, 1.79], Algol:[3.136, 40.956, 2.12], Alpheratz:[.14, 29.091, 2.06], Hamal:[2.12, 23.462, 2], Denebola:[11.818, 14.572, 2.14], Alphard:[9.46, -8.659, 2], Rasalhague:[17.582, 12.56, 2.08], Shaula:[17.56, -37.104, 1.62], Albireo:[19.512, 27.96, 3.05], Sadr:[20.37, 40.257, 2.23], Gienah:[20.77, 33.97, 2.48], DeltaCyg:[19.75, 45.131, 2.87] };
  const LINES = [['Betelgeuse', 'Bellatrix'], ['Bellatrix', 'Mintaka'], ['Mintaka', 'Alnilam'], ['Alnilam', 'Alnitak'], ['Alnitak', 'Saiph'], ['Mintaka', 'Rigel'], ['Betelgeuse', 'Alnitak'], ['Dubhe', 'Merak'], ['Merak', 'Phecda'], ['Phecda', 'Megrez'], ['Megrez', 'Dubhe'], ['Megrez', 'Alioth'], ['Alioth', 'Mizar'], ['Mizar', 'Alkaid'],
    ['Segin', 'Ruchbah'], ['Ruchbah', 'GammaCas'], ['GammaCas', 'Schedar'], ['Schedar', 'Caph'], ['Deneb', 'Sadr'], ['Sadr', 'Albireo'], ['Gienah', 'Sadr'], ['Sadr', 'DeltaCyg'], ['Castor', 'Pollux']];
  const rad = Math.PI / 180;
  const altaz = (raH, decD, date, lat, lng) => { const D = date.getTime() / 864e5 - 10957.5, gmst = (18.697374558 + 24.06570982441908 * D) % 24, lst = (gmst + lng / 15 + 48) % 24, H = (lst - raH) * 15 * rad, d = decD * rad, p = lat * rad;
    const alt = Math.asin(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H)), az = Math.atan2(-Math.sin(H), Math.tan(d) * Math.cos(p) - Math.sin(p) * Math.cos(H)); return [alt / rad, az]; };
  function open(){
    openPage('✨ Yıldız Haritası', body => {
      body.innerHTML = `<div class="stack"><input type="datetime-local" id="yzT"><div class="seg" id="yzC">${['arda', 'yagmur'].map((u, i) => `<button data-u="${u}" class="${i ? '' : 'on'}">${esc(USERS[u].city)}</button>`).join('')}</div><input id="yzL" maxlength="40" placeholder="Başlık (ör. İlk buluştuğumuz gece)"><button class="btn pink full" id="yzGo">Haritayı çiz</button></div><div id="paOut"></div>`;
      let city = 'arda'; $('#yzC', body).onclick = e => { const b = e.target.closest('[data-u]'); if (b) { city = b.dataset.u; $$('#yzC button', body).forEach(y => y.classList.toggle('on', y === b)); } };
      const c0 = ((S.special || {}).core || {}).together; $('#yzT', body).value = c0 ? c0 + 'T21:00' : new Date(now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
      $('#yzGo', body).onclick = () => { const v = $('#yzT', body).value; if (!v) return; const date = new Date(v), U = USERS[city], W = 1500, H = 2000, R0 = 620, cx = W / 2, cy = 720, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
        x.fillStyle = '#0b1230'; x.fillRect(0, 0, W, H); x.save(); x.beginPath(); x.arc(cx, cy, R0, 0, 7); x.clip(); const g = x.createRadialGradient(cx, cy, 0, cx, cy, R0); g.addColorStop(0, '#16224d'); g.addColorStop(1, '#070b1f'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        const P = {}; Object.entries(ST).forEach(([n, [ra, de, mg]]) => { const [alt, az] = altaz(ra, de, date, U.lat, U.lng); if (alt < 0) return; const r = (90 - alt) / 90 * R0; P[n] = [cx - r * Math.sin(az), cy - r * Math.cos(az), mg]; });
        for (let i = 0; i < 900; i++) { const a = Math.random() * 7, r = Math.sqrt(Math.random()) * R0; x.fillStyle = `rgba(255,255,255,${Math.random() * .5})`; x.fillRect(cx + r * Math.cos(a), cy + r * Math.sin(a), 1.4, 1.4); }
        x.strokeStyle = 'rgba(160,190,255,.55)'; x.lineWidth = 2; LINES.forEach(([a, b]) => { if (P[a] && P[b]) { x.beginPath(); x.moveTo(P[a][0], P[a][1]); x.lineTo(P[b][0], P[b][1]); x.stroke(); } });
        Object.values(P).forEach(([px, py, mg]) => { const s = Math.max(2, 9 - mg * 2.4); x.fillStyle = '#fff'; x.shadowColor = '#bcd2ff'; x.shadowBlur = s * 2; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); }); x.shadowBlur = 0; x.restore();
        x.strokeStyle = '#d9c38a'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, R0 + 14, 0, 7); x.stroke(); x.fillStyle = '#d9c38a'; x.font = '600 30px system-ui'; x.textAlign = 'center'; x.fillText('K', cx, cy - R0 - 30); x.fillText('G', cx, cy + R0 + 52); x.fillText('D', cx - R0 - 40, cy + 10); x.fillText('B', cx + R0 + 40, cy + 10);
        x.fillStyle = '#fff'; x.font = '700 92px "Dancing Script", cursive'; x.fillText($('#yzL', body).value.trim() || `${nameOf('arda')} & ${nameOf('yagmur')}`, cx, 1560); x.font = '500 38px system-ui'; x.fillStyle = '#d9c38a';
        x.fillText(date.toLocaleString('tr-TR', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' }), cx, 1650); x.fillText(`${U.city} · ${U.lat.toFixed(2)}°K ${U.lng.toFixed(2)}°D`, cx, 1710);
        c.toBlob(bl => { const u = URL.createObjectURL(bl); $('#paOut', body).innerHTML = `<img src="${u}" alt="" style="width:100%;border-radius:14px;margin-top:10px"><div class="row2" style="margin-top:8px"><button class="btn pink" id="yzS">Sohbete gönder</button><button class="btn sec" id="yzD">Kaydet</button></div>`;
          $('#yzS', body).onclick = () => sendImageFile(new File([bl], 'yildiz-haritasi.jpg', { type:'image/jpeg' })); $('#yzD', body).onclick = () => saveMedia(u, 'lilyum-yildiz-haritasi'); }, 'image/jpeg', .93); };
    });
  }
  LILY.register('p-yildiz', { open, _t:{ altaz } });
})();

