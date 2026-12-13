// Ortak Bahçe: 4×4 tarla, tohum ek, ikiniz de farklı günlerde sulayın, büyüsün, hasat edin. Hasat Evimiz'de harcanan 🪙 kazandırır.
(() => {
  const SEEDS = [ // [id, emoji, ad, gereken sulama günü, hasatta 🪙, fiyat]
    ['papatya', '🌼', 'Papatya', 2, 6, 2], ['lale', '🌷', 'Lale', 3, 10, 4], ['gul', '🌹', 'Gül', 4, 15, 6], ['aycicegi', '🌻', 'Ayçiçeği', 4, 14, 5],
    ['domates', '🍅', 'Domates', 3, 11, 4], ['cilek', '🍓', 'Çilek', 3, 12, 5], ['havuc', '🥕', 'Havuç', 2, 7, 2], ['misir', '🌽', 'Mısır', 4, 16, 6],
    ['lilyum', '🪷', 'Lilyum', 5, 25, 10], ['kiraz', '🍒', 'Kiraz', 5, 22, 9], ['kabak', '🎃', 'Balkabağı', 6, 30, 12], ['kaktus', '🌵', 'Kaktüs', 3, 9, 3]];
  const SD = Object.fromEntries(SEEDS.map(s => [s[0], s]));
  const STAGE = ['🟫', '🌱', '🌿', '🪴'];
  function open(){
    openPage('🌻 Ortak Bahçe', (body, onClean) => {
      const ref = R('bahce'); let d = {}, coins = 0, sel = null; const today = ymd(new Date(now()));
      const st = p => { const s = SD[p.k]; if (!s) return { pct:0 }; const w = Object.keys(p.w || {}).length, pct = Math.min(1, w / s[3]);
        const lastW = Math.max(p.at || 0, ...Object.values(p.w || {}).map(Number)); const dry = (now() - lastW) > 3 * 864e5 && pct < 1; return { s, w, pct, dry, ready:pct >= 1 }; };
      const draw = () => {
        const P = d.plots || {}, inv = d.kiler || {};
        body.innerHTML = `<div class="card bh-top"><span>🪙 <b>${coins}</b> <small class="mut">(Evimiz'de harca)</small></span><span>🧺 ${Object.values(inv).reduce((a, b) => a + b, 0)} hasat</span></div>
          <div class="bh-grid">${[...Array(16)].map((_, i) => { const p = P[i]; if (!p) return `<button class="bh-c empty" data-i="${i}">＋</button>`;
            const x = st(p); const em = x.ready ? x.s[1] : x.dry ? '🥀' : STAGE[Math.min(3, Math.floor(x.pct * 3) + (x.w ? 1 : 0))];
            const wt = (p.w || {})[today + '_' + ME];
            return `<button class="bh-c ${x.ready ? 'ready' : ''} ${sel === i ? 'sel' : ''}" data-i="${i}"><span>${em}</span><i style="width:${x.pct * 100}%"></i>${wt ? '<b class="bh-d">💧</b>' : ''}</button>`; }).join('')}</div>
          <div id="bhInfo"></div>
          <div class="section-title">Kiler</div><div class="opts">${Object.entries(inv).map(([k, n]) => `<span class="chip">${SD[k] ? SD[k][1] : '❔'} ${n}</span>`).join('') || '<span class="mut small">Henüz hasat yok</span>'}</div>
          <p class="mut small">Kural: Her bitki için her gün biriniz sulayabilir; <b>ikinizin sulaması ayrı sayılır</b>, yani birlikte suladığınızda iki kat hızlı büyür. 3 gün sulanmazsa solar (sulayınca canlanır).</p>`;
        info();
      };
      const info = () => { const el = $('#bhInfo', body); if (!el || sel === null) return; const p = (d.plots || {})[sel];
        if (!p) { el.innerHTML = `<div class="card"><b>Tohum seç</b><div class="bh-seeds">${SEEDS.map(s => `<button data-seed="${s[0]}" ${coins < s[5] ? 'disabled' : ''}><span>${s[1]}</span><b>${s[2]}</b><small>${s[3]} sulama · 🪙${s[5]} → 🪙${s[4]}</small></button>`).join('')}</div></div>`; return; }
        const x = st(p), wt = (p.w || {})[today + '_' + ME];
        el.innerHTML = `<div class="card"><div class="card-h"><b>${x.s[1]} ${x.s[2]}</b><small class="mut">${esc(nameOf(p.by))} ekti</small></div><p class="mut small">${x.w}/${x.s[3]} sulama${x.dry ? ' · 🥀 soldu, sula!' : ''}</p>
          ${x.ready ? `<button class="btn pink full" data-harv="1">🧺 Hasat et (+🪙${x.s[4]})</button>` : `<button class="btn ${wt ? 'sec' : 'pink'} full" data-water="1" ${wt ? 'disabled' : ''}>${wt ? '💧 Bugün suladın' : '💧 Sula'}</button>`}
          <button class="mini-btn" data-dig="1" style="margin-top:8px">Sök</button></div>`; };
      body.onclick = async e => { const t = e.target;
        const c = t.closest('[data-i]'); if (c) { sel = +c.dataset.i; draw(); return; }
        const sd = t.closest('[data-seed]'); if (sd && sel !== null) { const s = SD[sd.dataset.seed];
          if (!(await spendAt('ev/coins', s[5]))) return toast('Yeterli 🪙 yok');
          ref.child('plots/' + sel).set({ k:s[0], by:ME, at:TS }); vibrate(15); toast(s[1] + ' ekildi'); return; }
        if (t.closest('[data-water]') && sel !== null) { ref.child(`plots/${sel}/w/${today}_${ME}`).set(TS); vibrate(10);
          const p = d.plots[sel]; if (!(p.w || {})[today + '_' + PARTNER]) pushTo(PARTNER, { title:'💧 Bahçe', body:`${nameOf(ME)} ${SD[p.k][2]} suladı — sen de sularsan iki kat büyür`, tag:'bahce', url:'./' }, { throttle:'bahce', min:240 }); return; }
        if (t.closest('[data-harv]') && sel !== null) { const was = await takeOnce('bahce/plots/' + sel); if (!was || !SD[was.k]) return; const s = SD[was.k];
          R('ev/coins').transaction(v => (v || 0) + s[4]); ref.child('kiler/' + s[0]).transaction(v => (v || 0) + 1); confetti([s[1], '✨', '🪙'], 24); toast(`🧺 +🪙${s[4]}`); sel = null; return; }
        const dg = t.closest('[data-dig]'); if (dg && sel !== null) { armOnce(dg, () => { ref.child('plots/' + sel).remove(); sel = null; }); return; }
      };
      // İlk açılışta ikinize 20 🪙 başlangıç
      R('ev/start').transaction(v => v ? undefined : TS).then(r => { if (r.committed) R('ev/coins').transaction(v => (v || 0) + 20); });
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); const cb2 = R('ev/coins').on('value', s => { coins = s.val() || 0; draw(); });
      onClean(() => { ref.off('value', cb); R('ev/coins').off('value', cb2); });
    });
  }
  LILY.register('c-bahce', { open, SEEDS });
})();
