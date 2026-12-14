// 3.5 — Sadece İkimiz ek paket: Kazı-Kazan Mesaj, Yavaş Açılan Fotoğraf, Ateşli Bingo, Ateşli Tabu, Fısıltı Zinciri, Gece Yarısı Soru Kutusu,
// Gizli Hayranlık Mektubu (sadece 00:00–01:00), Romantik Senaryo Zarı, Gece Görevi Kartları, Bakış Kartları, Gizli İstek Kutusu, Ateşli Sıralama.
(() => {
  const N = u => esc(nameOf(u));
  const P = (t, r) => openPage(t, r, { back:openPrivateMenu });
  const ping = (t, b) => pushTo(PARTNER, { title:t, body:b, tag:'game', url:'./' }, { force:true });
  const CFG = {
    senaryo:{ e:'🎬', t:'Romantik Senaryo Zarı', m:'kart', send:true, d:'Mekân + ruh hâli + ilk cümle: bu geceki görüntülü aramanın oyunu.', L:['📍 Paris\'te bir otel balkonu · 😏 Cilveli · "Seni burada bulacağımı bilmiyordum…"', '📍 Yağmurlu bir kafe · 🥰 Romantik · "Şemsiyeni paylaşır mısın?"', '📍 Gece yarısı bir sahil · 🌙 Gizemli · "Yıldızları saymaya geldim, seni buldum."', '📍 Kar yağan bir dağ evi · 🔥 Sıcak · "Şömineyi yakmamda yardım eder misin?"', '📍 Bir maskeli balo · 🎭 Gizemli · "Maskenin altında kim var?"', '📍 Bir kütüphanenin arka rafı · 🤫 Fısıltılı · "Bu kitabı ben de arıyordum…"', '📍 Bir konser kalabalığı · 💃 Eğlenceli · "Bu şarkıda benimle dans eder misin?"', '📍 Bir tren kompartımanı · 🌄 Nostaljik · "Bu koltuk boş mu?"'] },
    gorev:{ e:'🌙', t:'Gece Görevi Kartları', m:'kart', send:true, d:'Her gece bir romantik görev; ikiniz de yapınca tamam.', L:['Ona 3 cümlelik bir aşk itirafı yaz', 'Ona uyumadan önce fısıltılı bir sesli mesaj at', 'En sevdiğin fotoğrafını "neden bu?" notuyla gönder', 'Ona yarın için tatlı bir söz ver', 'Görüntülü aramada 1 dakika sadece gözlerine bak', 'Ona en çekici bulduğun 3 şeyi söyle', 'Ona bir şarkı ithaf et ve nedenini anlat', 'Bu gece ona bir masal başlat', 'Ona bir "iyi geceler öpücüğü" sesli mesajı gönder', 'Ona seni en çok neyin heyecanlandırdığını söyle'] },
    bakis:{ e:'👀', t:'Bakış Kartları', m:'kart', send:true, d:'Görüntülü aramada yapılacak romantik bakış görevleri.', L:['30 saniye konuşmadan göz göze bakın', 'Sadece gözlerinle "seni seviyorum" de', 'Göz kırpmadan en uzun kim bakacak?', 'Gülmeden 20 saniye bakın — gülen öpücük borçlu', 'Göz göze bakarken birbirinize bir iltifat fısıldayın', 'Bakışınla onu güldürmeye çalış', 'Gözlerini kapat, onu tarif et; sonra aç ve bak'] },
    istek:{ e:'📮', t:'Gizli İstek Kutusu', m:'esles', add:true, d:'İsteğini yaz; o da aynı şeyi isterse ikinize birden açılır, istemezse hiç görünmez.', L:['Bu hafta uzun bir görüntülü gece', 'Bir sonraki buluşmada sürpriz', 'Birbirimize masaj', 'Bir gece kaçamağı', 'Birlikte banyo köpüğü', 'Kahvaltıyı yatakta yapmak', 'Bütün gün sarılarak film', 'Yeni bir şey denemek (romantik)'] },
    sira:{ e:'🔥', t:'Ateşli Sıralama', m:'sirala', d:'Listeyi kendine göre sırala; o tahmin etsin.', L:[['Senin en çekici özelliklerin', ['Gözlerin', 'Gülüşün', 'Sesin', 'Kokun', 'Ellerin']], ['En sevdiğim dokunuşun', ['Saçımla oynaman', 'Elimi tutman', 'Sarılman', 'Yanağıma öpücük', 'Sırtımı okşaman']], ['En romantik an', ['Gün batımı', 'Yağmur altında', 'Mum ışığında', 'Sabah yatakta', 'Yıldızların altında']]] }
  };
  const run = async k => { const M = await loadMod('y-motor'); M.ENG[CFG[k].m]('oz_' + k, CFG[k]); };

  function kazi(){ P('🪙 Kazı-Kazan Mesaj', (body, onClean) => { const ref = R('private3/kazi'); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts), mine = L.filter(([, x]) => x.to === ME);
      body.innerHTML = `<div class="card"><b>Ona gizli bir mesaj yaz</b><input id="kzT" maxlength="120" placeholder="Parmağıyla kazıyınca açılacak…"><button class="btn pink full" id="kzS">Kazı-kazan yap</button></div>
        ${mine.map(([id, x]) => `<div class="kz-card"><div class="kz-msg">${esc(x.t)}</div>${x.open ? '' : `<canvas class="kz-cv" data-k="${esc(id)}" width="300" height="110"></canvas>`}<small>${N(x.by)}</small></div>`).join('') || '<p class="mut center">Sana gelen kazı-kazan yok</p>'}`;
      body.querySelectorAll('.kz-cv').forEach(cv => { const c = cv.getContext('2d'); const g = c.createLinearGradient(0, 0, 300, 110); g.addColorStop(0, '#c0c0c0'); g.addColorStop(1, '#8e8e8e'); c.fillStyle = g; c.fillRect(0, 0, 300, 110); c.fillStyle = '#555'; c.font = 'bold 18px system-ui'; c.textAlign = 'center'; c.fillText('🪙 Kazı!', 150, 60);
        c.globalCompositeOperation = 'destination-out'; let n = 0; const sc = e => { const r = cv.getBoundingClientRect(); c.beginPath(); c.arc((e.clientX - r.left) / r.width * 300, (e.clientY - r.top) / r.height * 110, 16, 0, 7); c.fill(); if (++n === 60) ref.child(cv.dataset.k + '/open').set(Date.now()); };
        cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); sc(e); cv.onpointermove = sc; }; cv.onpointerup = () => cv.onpointermove = null; }); };
    body.onclick = e => { if (e.target.id !== 'kzS') return; const t = $('#kzT', body).value.trim(); if (!t) return; ref.push({ by:ME, to:PARTNER, t, ts:Date.now() }); ping('🪙 Kazı-kazan!', 'Sana kazıyınca açılan bir mesaj var 😏'); toast('Gönderildi'); };
    const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'kzT' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  function yavas(){ P('🌫️ Yavaş Açılan Fotoğraf', (body, onClean) => { const ref = R('private3/yavas'); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts);
      body.innerHTML = `<p class="mut small center">Gönderdiğin fotoğraf onun her dokunuşunda biraz daha netleşir (10 dokunuş).</p><label class="btn pink full">📸 Fotoğraf gönder<input type="file" accept="image/*" id="yvF" hidden></label>
        ${L.map(([id, x]) => { const n = x.n || 0, bl = Math.max(0, 28 - n * 2.8); return `<div class="yv-it" ${x.to === ME && n < 10 ? `data-tap="${esc(id)}"` : ''}><img src="${esc(cldThumb(x.u, 700))}" style="filter:blur(${x.to === ME ? bl : 0}px)" alt=""><small>${x.to === ME ? (n < 10 ? `👆 ${10 - n} dokunuş kaldı` : '✨ Tamamen açıldı') : `${N(PARTNER)} ${n}/10 açtı`}</small></div>`; }).join('')}`; };
    body.onclick = e => { const t = e.target.closest('[data-tap]'); if (t) { ref.child(t.dataset.tap + '/n').transaction(v => Math.min(10, (v || 0) + 1)); vibrate(8); } };
    body.onchange = async e => { if (e.target.id !== 'yvF' || !e.target.files[0]) return; try { const u = await cloudUpload(await shrinkImage(e.target.files[0])); ref.push({ by:ME, to:PARTNER, u, n:0, ts:Date.now() }); ping('🌫️ Yavaş açılan fotoğraf', 'Dokundukça netleşecek 😉'); } catch(err) { toast('Yüklenemedi'); } };
    const cb = ref.limitToLast(12).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const BINGO = ['Gece yarısı "seni seviyorum"', 'Sürpriz sesli mesaj', 'Uzun görüntülü arama', 'Cilveli bir fotoğraf', 'Birlikte uykuya dalmak (telefonda)', 'Bir iltifat yağmuru', 'Ortak şarkıyla dans', 'Bir kıskançlık itirafı', 'Kupon kullanmak', 'Fısıltı sesli mesaj', 'Mum ışığında konuşma', 'Bir sır paylaşmak', 'Ateş Ölçer 90°+', 'Göz göze 1 dakika', 'Bir öpücük borcu', 'Gece mektubu', 'Yeni bir lakap', 'Tatlı bir kavga ve barışma', 'Sabaha kadar mesajlaşma', 'Birlikte film', 'Bir hayal planı', 'Fotoğraf cesareti', 'Romantik senaryo', 'Sarılma görüntüsü 🤗', 'Serbest kare ⭐'];
  function bingo(){ P('🎯 Ateşli Bingo', (body, onClean) => { const ref = R('private3/bingo'); let d = {}; const m = ymd(new Date(now())).slice(0, 7);
    const draw = () => { const M = d[m] || {}, card = M.card || BINGO.slice(0, 25), mark = M.mark || {}; const lines = []; for (let i = 0; i < 5; i++) { lines.push([0, 1, 2, 3, 4].map(j => i * 5 + j)); lines.push([0, 1, 2, 3, 4].map(j => j * 5 + i)); } lines.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
      const done = lines.filter(l => l.every(i => mark[i])).length;
      body.innerHTML = `<p class="mut small center">Bu ay yaşadığınız romantik anları işaretleyin. Bir sıra tamamlanınca BİNGO! (${m})</p><div class="bg-grid">${card.map((t, i) => `<button class="bg-c ${mark[i] ? 'on ' + mark[i] : ''}" data-b="${i}">${esc(t)}</button>`).join('')}</div><p class="center"><b>${done ? `🎉 ${done} BİNGO!` : 'Henüz bingo yok'}</b></p>`; };
    body.onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; const M = d[m] || {}; if (!M.card) ref.child(m + '/card').set(BINGO.slice(0, 24).sort(() => Math.random() - .5).concat([BINGO[24]]).slice(0, 25)); const cur = (M.mark || {})[b.dataset.b]; ref.child(`${m}/mark/${b.dataset.b}`).set(cur ? null : ME); };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const TABU = [['Öpücük', ['dudak', 'öpmek', 'yanak', 'sevgili']], ['Sarılmak', ['kol', 'sıkı', 'kucak', 'sevgi']], ['Randevu', ['buluşma', 'akşam', 'yemek', 'sevgili']], ['Mum', ['ışık', 'ateş', 'romantik', 'yakmak']], ['Fısıltı', ['kulak', 'sessiz', 'konuşmak', 'gizli']], ['Masaj', ['sırt', 'yağ', 'el', 'rahatlamak']], ['Göz kırpmak', ['göz', 'kapak', 'işaret', 'flört']], ['Kalp', ['aşk', 'organ', 'atış', 'sevgi']], ['Parfüm', ['koku', 'şişe', 'sıkmak', 'boyun']], ['Dans', ['müzik', 'ayak', 'sallanmak', 'ritim']], ['Yanak', ['yüz', 'öpücük', 'kızarmak', 'pembe']], ['Gül', ['çiçek', 'kırmızı', 'diken', 'sevgililer']], ['Balayı', ['evlilik', 'tatil', 'yeni evli', 'otel']], ['Flört', ['kur', 'sevgili', 'ilgi', 'cilve']], ['Sevgililer Günü', ['şubat', '14', 'hediye', 'aşk']]];
  function tabu(){ P('🚫 Ateşli Tabu', (body, onClean) => { let i = Math.floor(Math.random() * TABU.length), t0 = 0, iv = null, ok = 0;
    const draw = () => { const [w, ban] = TABU[i % TABU.length]; const left = t0 ? Math.max(0, 60 - (Date.now() - t0) / 1000) : 60;
      body.innerHTML = `<p class="mut small center">Görüntülü aramada anlat; yasak kelimeleri kullanma!</p><div class="card center tb-card"><h2>${esc(w)}</h2>${ban.map(b => `<div class="tb-ban">🚫 ${esc(b)}</div>`).join('')}</div>
        <p class="center"><b id="tbT">${Math.ceil(left)}</b> sn · ✅ ${ok}</p><div class="row2">${t0 && left > 0 ? '<button class="btn pink" id="tbOk">✅ Bildi</button><button class="btn sec" id="tbP">⏭ Pas</button>' : '<button class="btn pink" id="tbGo">60 sn başlat</button>'}</div>`; };
    draw(); body.onclick = e => { if (e.target.id === 'tbGo') { t0 = Date.now(); ok = 0; clearInterval(iv); iv = setInterval(() => { const el = $('#tbT', body); const l = Math.max(0, 60 - (Date.now() - t0) / 1000); if (el) el.textContent = Math.ceil(l); if (l <= 0) { clearInterval(iv); toast(`⏰ ${ok} doğru!`); draw(); } }, 300); draw(); }
      if (e.target.id === 'tbOk') { ok++; i++; vibrate(15); draw(); } if (e.target.id === 'tbP') { i++; draw(); } };
    onClean(() => clearInterval(iv)); }); }

  function fisilti(){ P('🌬️ Fısıltı Zinciri', (body, onClean) => { const ref = R('private3/fisilti'); let d = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => a[1].ts - b[1].ts), last = L[L.length - 1], turn = !last || last[1].by !== ME;
      body.innerHTML = `<p class="mut small center">Sadece fısıltıyla sesli mesaj; sırayla. Zincir kopmasın 🔗 (${L.length} halka)</p>${L.slice(-12).map(([, x]) => `<div class="cs-it"><span>${N(x.by)}</span><button class="mini-btn" data-play="${esc(x.u)}" data-mus="fs-${x.ts}">▶ Dinle</button></div>`).join('')}
        ${turn ? '<button class="btn pink full" id="fsR">🎙️ Fısılda (15 sn)</button>' : `<p class="mut center">Sıra ${N(PARTNER)}'da 🤫</p>`}`;
      body.querySelectorAll('[data-play]').forEach(b => b.onclick = () => musToggle(b.dataset.mus, playableAudio(b.dataset.play))); };
    body.onclick = async e => { if (e.target.id !== 'fsR') return; const M = await loadMod('c-paket'); M.recordClip(15, u => { ref.push({ by:ME, u, ts:Date.now() }); ping('🌬️ Fısıltı', `${nameOf(ME)} kulağına fısıldadı 🤫`); }); };
    const cb = ref.limitToLast(30).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const isMidnightHour = () => new Date(now()).getHours() === 0;
  const nextMidnight = () => { const t = new Date(now()); t.setHours(24, 0, 0, 0); return t.getTime(); };
  function hayranlik(){ P('💘 Gizli Hayranlık Mektubu', (body, onClean) => { const ref = R('private3/hayranlik'); let d = {}, opened = {};
    const draw = () => { const L = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts);
      body.innerHTML = `<p class="mut small center">Sadece gece 00:00–01:00 arası açılabilen cilveli mektuplar. Saat 01:00'de yine kilitlenir 🌙</p>
        <div class="card"><textarea id="hyT" rows="4" maxlength="2000" placeholder="Gizli hayranından…"></textarea><button class="btn pink full" id="hyS">Mühürle</button></div>
        ${L.map(([id, x]) => `<div class="card"><div class="card-h"><b>${x.to === ME ? '💘 Bir hayranın var' : 'Senin mektubun'}</b><small class="mut">${new Date(x.ts).toLocaleDateString('tr-TR')}</small></div>${opened[id] ? `<p style="font-family:'Dancing Script',cursive;font-size:20px">${esc(opened[id])}</p>` : x.to === ME ? (isMidnightHour() && now() >= x.at ? `<button class="btn pink full" data-op="${esc(id)}">🌙 Aç</button>` : '<p class="mut">🔒 Gece 00:00–01:00 arası açılır</p>') : '<p class="mut">🔒 Mühürlü</p>'}</div>`).join('')}`; };
    body.onclick = async e => { const t = e.target;
      if (t.id === 'hyS') { const v = $('#hyT', body).value.trim(); if (!v) return; const at = nextMidnight(); let o = { by:ME, to:PARTNER, at, ts:Date.now() };
        try { const r = await workerCall('/tl', { op:'seal', data:v, at }); if (r && r.sealed) o.sealed = r.sealed; else return toast('Mühür servisine ulaşılamadı'); } catch(err) { return toast('Mühür servisine ulaşılamadı'); }
        await ref.push(o); toast('💘 Mühürlendi'); ping('💘 Gizli hayranın var', 'Gece 00:00\'da açabilirsin 🌙'); return; }
      const op = t.closest('[data-op]'); if (op) { const x = d[op.dataset.op]; try { const r = await workerCall('/tl', { op:'open', sealed:x.sealed, at:x.at }); if (!r || !r.ok) throw new Error(r && r.error); opened[op.dataset.op] = r.data; setTimeout(() => { delete opened[op.dataset.op]; draw(); }, Math.max(1000, (() => { const e1 = new Date(now()); e1.setHours(1, 0, 0, 0); return e1 - now(); })())); draw(); } catch(err) { toast('Açılamadı'); } } };
    const cb = ref.limitToLast(20).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'hyT' && ae.value) return; draw(); }); onClean(() => { ref.off('value', cb); opened = {}; }); }); }

  function gyKutu(){ P('🌙 Gece Yarısı Soru Kutusu', (body, onClean) => { const ref = R('private3/gykutu'); let d = {}; const night = () => { const h = new Date(now()).getHours(); return h >= 23 || h < 3; };
    const Q = ['Bu gece aklından geçen ama söylemediğin şey?', 'Şu an yanımda olsan ilk ne yapardın?', 'Benimle ilgili en son kurduğun hayal?', 'Bu gece rüyanda ne görmek istersin?', 'Bana en çok ne zaman sarılmak istedin bugün?', 'Seni en çok baştan çıkaran hâlim?', 'Bir gece kaçamağında nereye giderdik?', 'Bana fısıldamak istediğin tek cümle?'];
    const draw = () => { const k = ymd(new Date(now() - (new Date(now()).getHours() < 3 ? 864e5 : 0))), D = d[k] || {}, q = Q[[...k].reduce((a, c) => a + c.charCodeAt(0), 0) % Q.length];
      body.innerHTML = night() ? `<div class="card center gc-hero"><small>Bu gecenin sorusu</small><h3>${esc(q)}</h3></div>${D[ME] ? `<p class="center">✅ Cevabın kilitlendi</p>` : '<textarea id="gyA" rows="3" maxlength="500"></textarea><button class="btn pink full" id="gyS">Cevapla ve kilitle</button>'}${D[ME] && D[PARTNER] ? ['arda', 'yagmur'].map(u => `<div class="card"><b>${N(u)}:</b> ${esc(D[u])}</div>`).join('') : D[PARTNER] ? '<p class="mut center">O cevapladı — sen de cevaplayınca görürsün</p>' : ''}`
        : '<div class="card center gc-hero"><div style="font-size:44px">🌙</div><b>Kutu sadece gece 23:00–03:00 arası açık</b></div>'; };
    body.onclick = e => { if (e.target.id !== 'gyS') return; const v = $('#gyA', body).value.trim(); if (!v) return; const k = ymd(new Date(now() - (new Date(now()).getHours() < 3 ? 864e5 : 0))); ref.child(`${k}/${ME}`).set(v.slice(0, 500)); ping('🌙 Gece yarısı kutusu', `${nameOf(ME)} bu gecenin sorusunu cevapladı 😏`); };
    const cb = ref.limitToLast(10).on('value', s => { d = s.val() || {}; const ae = document.activeElement; if (ae && ae.id === 'gyA' && ae.value) return; draw(); }); onClean(() => ref.off('value', cb)); }); }

  const ITEMS = [['kazi', '🪙💌', 'Kazı-Kazan Mesaj', 'Kazıyınca açılır'], ['yavas', '🌫️📸', 'Yavaş Açılan Foto', 'Dokundukça netleşir'], ['bingo', '🎯🔥', 'Ateşli Bingo', 'Aylık romantik anlar'], ['tabu', '🚫😏', 'Ateşli Tabu', 'Yasak kelime yok!'],
    ['fisilti', '🌬️🔗', 'Fısıltı Zinciri', 'Sadece fısıltı'], ['hayranlik', '💘🌙', 'Gizli Hayranlık', '00:00–01:00 arası'], ['gykutu', '🌙❓', 'Gece Yarısı Kutusu', 'Gece açılan soru'], ['senaryo', '🎬🎲', 'Senaryo Zarı', 'Mekân + ruh hâli'],
    ['gorev', '🌙🃏', 'Gece Görevleri', 'Her gece bir görev'], ['bakis', '👀💓', 'Bakış Kartları', 'Göz göze'], ['istek', '📮🤫', 'Gizli İstek Kutusu', 'Eşleşirse açılır'], ['sira', '🔥🔢', 'Ateşli Sıralama', 'Tahmin et']];
  const API = { ITEMS, kazi, yavas, bingo, tabu, fisilti, hayranlik, gykutu:gyKutu };
  Object.keys(CFG).forEach(k => API[k] = () => run(k));
  API.run = k => (API[k] || (() => {}))();
  LILY.register('y-ozel', API);
})();
