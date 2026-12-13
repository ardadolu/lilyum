// Kim Daha Çok Özledi: tek dokunuş sayacı; partnerde hafif titreşim/animasyon, bildirim gruplanır; gün sonu düello.
(() => { LILY.register('c-ozledim', { open(){
  openPage('🥺 Kim Daha Çok Özledi', (body, onClean) => {
    const day = ymd(new Date(now())), ref = R('ozledim'); let d = {}, pt = 0;
    const draw = () => { const t = (d[day] || {}), a = t.arda || 0, y = t.yagmur || 0, wk = Object.entries(d).filter(([k]) => k >= ymd(new Date(now() - 6 * 864e5))).reduce((s, [, v]) => { s.arda += v.arda || 0; s.yagmur += v.yagmur || 0; return s; }, { arda:0, yagmur:0 });
      body.innerHTML = `<div class="oz"><div class="oz-s"><b>${a}</b><span>${esc(nameOf('arda'))}</span></div><button class="oz-b" id="ozB" aria-label="Özledim">🥺<small>Özledim</small></button><div class="oz-s"><b>${y}</b><span>${esc(nameOf('yagmur'))}</span></div></div>
        <p class="center">${a === y ? 'Bugün berabere 💞' : `Bugün ${esc(nameOf(a > y ? 'arda' : 'yagmur'))} daha çok özlüyor`}</p>
        <p class="mut small center">Bu hafta: ${esc(nameOf('arda'))} ${wk.arda} · ${wk.yagmur} ${esc(nameOf('yagmur'))}</p>
        <div class="oz-hist">${Object.keys(d).sort().reverse().slice(1, 8).map(k => { const v = d[k] || {}; return `<div><small>${esc(fmtDate(parseD(k)))}</small><span>${v.arda || 0} – ${v.yagmur || 0} ${(v.arda || 0) === (v.yagmur || 0) ? '🤝' : (v.arda || 0) > (v.yagmur || 0) ? '☀️' : '🌙'}</span></div>`; }).join('')}</div>`;
      $('#ozB', body).onclick = e => { ref.child(`${day}/${ME}`).transaction(c => (+c || 0) + 1); vibrate(15); const b = e.currentTarget; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
        if (Date.now() - pt > 600000) { pt = Date.now(); pushTo(PARTNER, { title:'🥺', body:`${nameOf(ME)} seni özledi`, tag:'oz', url:'./' }); } }; };
    let prevHis = null;
    const cb = ref.limitToLast(10).on('value', s => { d = s.val() || {}; const his = ((d[day] || {})[PARTNER]) || 0; if (prevHis !== null && his > prevHis) { vibrate(20); confetti(['🥺', '💗'], 6); } prevHis = his; draw(); }); onClean(() => ref.off('value', cb));
  });
} }); })();
