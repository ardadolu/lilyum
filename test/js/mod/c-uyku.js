// Uyku Günlüğü: "Yatıyorum" / "Uyandım" ile ikinizin uyku saatleri, kalite puanı, 7 günlük grafik, ortalama, "aynı saatte yattık" serisi
(() => {
  const dur = x => x && x.bed && x.wake && x.wake > x.bed ? (x.wake - x.bed) / 36e5 : 0;
  const hm = h => `${Math.floor(h)}s ${Math.round((h % 1) * 60)}dk`;
  const nightKey = ts => { const d = new Date(ts); if (d.getHours() < 14) d.setDate(d.getDate() - 1); return ymd(d); }; // gece 03'te yatsan da önceki günün gecesi
  function open(){
    openPage('😴 Uyku Günlüğü', (body, onClean) => {
      const ref = R('uyku'); let d = {};
      const draw = () => {
        const mine = d[ME] || {}, open_ = Object.entries(mine).find(([, x]) => x.bed && !x.wake && now() - x.bed < 20 * 36e5);
        const days = [...Array(7)].map((_, i) => nightKey(now() - (6 - i) * 864e5));
        const avg = u => { const v = Object.values(d[u] || {}).map(dur).filter(Boolean).slice(-14); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
        let streak = 0; for (let i = 0; i < 60; i++) { const k = nightKey(now() - i * 864e5), a = (d.arda || {})[k], y = (d.yagmur || {})[k]; if (a && y && a.bed && y.bed && Math.abs(a.bed - y.bed) <= 30 * 6e4) streak++; else if (i > 0) break; }
        body.innerHTML = `<div class="card center">${open_ ? `<p>🌙 ${fmtTime(open_[1].bed)}'de yattın</p><div class="uy-q">${[1, 2, 3, 4, 5].map(n => `<button data-q="${n}">${'⭐'.repeat(n)}</button>`).join('')}</div><p class="mut small">Uyandıysan uykunu puanla</p>`
            : `<button class="btn pink full" id="uyBed">🌙 Yatıyorum</button><p class="mut small">${esc(nameOf(PARTNER))}'a iyi geceler bildirimi gider</p>`}</div>
          <div class="card"><div class="card-h"><b>Son 7 gece</b><small class="mut">🔥 Aynı saatte yatma serisi: ${streak}</small></div>
            <div class="uy-chart">${days.map(k => `<div class="uy-col">${['arda', 'yagmur'].map(u => { const h = dur((d[u] || {})[k]); return `<i class="${u}" style="height:${Math.min(100, h / 10 * 100)}%" title="${h ? hm(h) : ''}"></i>`; }).join('')}<small>${['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'][parseD(k).getDay()]}</small></div>`).join('')}</div>
            <div class="row2 small"><span><i class="uy-dot arda"></i>${esc(nameOf('arda'))} ort. ${avg('arda') ? hm(avg('arda')) : '—'}</span><span><i class="uy-dot yagmur"></i>${esc(nameOf('yagmur'))} ort. ${avg('yagmur') ? hm(avg('yagmur')) : '—'}</span></div></div>
          <div class="card"><b>Geceler</b>${[...new Set([...Object.keys(d.arda || {}), ...Object.keys(d.yagmur || {})])].sort().reverse().slice(0, 14).map(k => `<div class="uy-row"><b>${fmtDate(parseD(k)).replace(/ \d{4}$/, '')}</b>${['arda', 'yagmur'].map(u => { const x = (d[u] || {})[k];
            return `<span>${x ? `${fmtTime(x.bed)}${x.wake ? '→' + fmtTime(x.wake) : ' 💤'} ${x.q ? '⭐' + x.q : ''}` : '—'}</span>`; }).join('')}</div>`).join('') || '<p class="mut small">Henüz kayıt yok</p>'}
            <p class="mut small">Önerilen: 7–9 saat. Bu sayfa sağlık tavsiyesi değildir, sadece ikinizin alışkanlığını gösterir.</p></div>`;
      };
      body.onclick = e => { const t = e.target;
        if (t.id === 'uyBed') { const k = nightKey(now()); ref.child(`${ME}/${k}`).set({ bed:now() }); pushTo(PARTNER, { title:'🌙 İyi geceler', body:`${nameOf(ME)} uyumaya gidiyor 💤`, tag:'sleep', url:'./' }, { force:true }); toast('İyi uykular 🌙'); return; }
        const q = t.closest('[data-q]'); if (q) { const o = Object.entries(d[ME] || {}).find(([, x]) => x.bed && !x.wake); if (!o) return; ref.child(`${ME}/${o[0]}`).update({ wake:now(), q:+q.dataset.q });
          pushTo(PARTNER, { title:'☀️ Günaydın', body:`${nameOf(ME)} uyandı (${hm((now() - o[1].bed) / 36e5)} uyudu)`, tag:'sleep', url:'./' }); return; }
      };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-uyku', { open });
})();
