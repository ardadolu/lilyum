// Sevgi dili görevleri: Sevgi Dili Testi sonucuna göre partnerin için haftalık 3 küçük öneri; yapınca işaretle, partner "hissettim 💞" der.
(() => { LILY.register('c-sevgidili', { open(){
  const POOL = registerContent('cift_sevgidili', { t:'Birlikte: Sevgi dili görevleri', d:'dil | görev  (dil: s=onay sözleri, z=zaman, h=hediye, y=yardım, t=dokunma)', pair:true, arr:[
    ['s', 'Ona sesli bir iltifat kaydı gönder'], ['s', 'Onunla gurur duyduğun bir şeyi yaz'], ['s', 'Gün içinde 3 kez "seni düşünüyorum" de'], ['z', '30 dakika telefonsuz görüntülü sohbet'], ['z', 'Birlikte aynı anda bir film başlatın'], ['z', 'Uyumadan önce 15 dakika sadece onu dinle'],
    ['h', 'Küçük bir sürpriz sipariş et'], ['h', 'Ona özel bir çalma listesi hazırla'], ['h', 'Hediye kutusuna bir not bırak'], ['y', 'Onun yapacağı bir işi kolaylaştır (hatırlatma, plan)'], ['y', 'Sınav/iş gününde ona hazırlık listesi yap'], ['y', 'Sorununu sadece dinle, çözüm sunma'],
    ['t', 'Görüşünce uzun bir sarılma'], ['t', 'Birlikte Dokun\'da 1 dakika'], ['t', 'Ona sarılma emojisiyle sesli mesaj']] });
  const NAMES = { s:'Onay sözleri', z:'Nitelikli zaman', h:'Hediye', y:'Hizmet/yardım', t:'Fiziksel temas' };
  openPage('💗 Sevgi Dili Görevleri', (body, onClean) => {
    const wk = weekKey(new Date(now())), ref = R('sevgidili/' + wk); let d = {}, ll = null;
    R('lovelang').once('value').then(s => { ll = s.val() || {}; draw(); });
    const pickFor = u => { const res = (ll || {})[u] || {}, top = Object.entries(res.scores || res.s || res || {}).filter(([k, v]) => NAMES[k] && typeof v === 'number').sort((a, b) => b[1] - a[1]).map(([k]) => k); const langs = top.length ? top.slice(0, 2) : ['s', 'z'];
      const seed = [...(wk + u)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7); const cands = POOL.filter(([l]) => langs.includes(l)); return [0, 1, 2].map(i => cands[(seed + i * 7) % Math.max(1, cands.length)]).filter(Boolean); };
    const draw = () => { if (!ll) { body.innerHTML = '<p class="mut center">Yükleniyor…</p>'; return; } const tasks = pickFor(PARTNER), st = d[ME] || {}, his = d[PARTNER] || {}, hisTasks = pickFor(ME);
      body.innerHTML = `<p class="mut small">${esc(nameOf(PARTNER))}'ın sevgi diline göre bu haftaki görevlerin${Object.keys((ll || {})[PARTNER] || {}).length ? '' : ' (Sevgi Dili Testi yapılmadı, genel öneriler)'}:</p>
        ${tasks.map(([l, t], i) => { const x = st[i] || {}; return `<div class="card"><small class="mut">${NAMES[l]}</small><p style="margin:4px 0 8px">${esc(t)}</p>${x.done ? `<p class="small">✅ Yaptın${x.felt ? ' · ' + esc(nameOf(PARTNER)) + ' hissetti 💞' : ''}</p>` : `<button class="btn sec" data-dn="${i}">Yaptım</button>`}</div>`; }).join('')}
        <div class="section-title" style="padding:12px 2px 6px">${esc(nameOf(PARTNER))}'ın senin için yaptıkları</div>
        ${hisTasks.map(([, t], i) => { const x = his[i] || {}; return x.done ? `<div class="cs-it"><span>${esc(t)}</span>${x.felt ? '<small>💞</small>' : `<button class="btn ghost sm" data-ft="${i}">Hissettim 💞</button>`}</div>` : ''; }).join('') || '<p class="mut small">Bu hafta henüz yok</p>'}`; };
    body.onclick = e => { const dn = e.target.closest('[data-dn]'); if (dn) { ref.child(`${ME}/${dn.dataset.dn}`).update({ done:TS }); pushTo(PARTNER, { title:'💗 Sevgi dili', body:`${nameOf(ME)} senin için bir şey yaptı — hissettin mi?`, tag:'cift', url:'./' }); }
      const ft = e.target.closest('[data-ft]'); if (ft) { ref.child(`${PARTNER}/${ft.dataset.ft}/felt`).set(TS); confetti(['💞'], 10); } };
    const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
  });
} }); })();
