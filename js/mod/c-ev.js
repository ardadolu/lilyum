// Evimiz: ortak sanal oda. Bahçeden ve günlük girişten kazanılan 🪙 ile eşya alın, odaya yerleştirin; duvar/zemin rengi seçin.
(() => {
  const SHOP = [ // [id, emoji, ad, fiyat]
    ['kanepe', '🛋️', 'Kanepe', 30], ['yatak', '🛏️', 'Yatak', 35], ['sandalye', '🪑', 'Sandalye', 10], ['lamba', '🪔', 'Lamba', 8], ['ayna', '🪞', 'Ayna', 12],
    ['cicek', '🪴', 'Saksı', 6], ['buket', '💐', 'Buket', 9], ['tablo', '🖼️', 'Tablo', 14], ['tv', '📺', 'Televizyon', 40], ['radyo', '📻', 'Radyo', 16],
    ['kitap', '📚', 'Kitaplık', 18], ['gitar', '🎸', 'Gitar', 22], ['oyuncak', '🧸', 'Ayıcık', 10], ['mum', '🕯️', 'Mum', 5], ['saat', '🕰️', 'Saat', 15],
    ['kahve', '☕', 'Kahve köşesi', 12], ['kek', '🎂', 'Pasta', 8], ['akvaryum', '🐠', 'Akvaryum', 28], ['kus', '🦜', 'Papağan', 26], ['kar', '⛄', 'Kardan adam', 20],
    ['agac', '🎄', 'Yılbaşı ağacı', 24], ['balon', '🎈', 'Balon', 4], ['kalp', '💖', 'Kalp', 6], ['yildiz', '🌟', 'Yıldız', 6], ['halı', '🟥', 'Halı', 14], ['pencere', '🪟', 'Pencere', 16]];
  const SH = Object.fromEntries(SHOP.map(s => [s[0], s]));
  const WALLS = ['#f6e7d8', '#fde2ea', '#e3ecff', '#e6f5e9', '#efe6ff', '#2b2d42', '#3d2c3e', '#fff7d6'];
  const FLOORS = ['#b08968', '#7f5539', '#d6ccc2', '#a3b18a', '#6d6875', '#e5989b'];
  const W = 6, H = 5;
  function open(){
    openPage('🏡 Evimiz', (body, onClean) => {
      const ref = R('ev'); let d = {}, sel = null, mode = 'oda'; const today = ymd(new Date(now()));
      const draw = () => { const room = d.room || {}, inv = d.inv || {}, coins = d.coins || 0;
        const daily = ((d.daily || {})[today] || {})[ME];
        body.innerHTML = `<div class="card bh-top"><span>🪙 <b>${coins}</b></span>${daily ? '<small class="mut">Günlük 🪙 alındı</small>' : '<button class="mini-btn" id="evDay">🎁 Günlük +5🪙</button>'}</div>
          <div class="seg">${[['oda', '🏠 Oda'], ['magaza', '🛍️ Mağaza'], ['renk', '🎨 Renkler']].map(([k, t]) => `<button class="${k === mode ? 'on' : ''}" data-evm="${k}">${t}</button>`).join('')}</div>
          <div class="ev-room" style="--wall:${esc(d.wall || WALLS[0])};--floor:${esc(d.floor || FLOORS[0])}">${[...Array(W * H)].map((_, i) => { const it = room[i];
            return `<button class="ev-c ${sel === i ? 'sel' : ''} ${i >= W * 3 ? 'fl' : ''}" data-c="${i}">${it ? (SH[it.k] || [0, '❔'])[1] : ''}</button>`; }).join('')}</div>
          <div id="evP"></div>`;
        const P = $('#evP', body);
        if (mode === 'magaza') P.innerHTML = `<div class="bh-seeds">${SHOP.map(s => `<button data-buy="${s[0]}" ${coins < s[3] ? 'disabled' : ''}><span>${s[1]}</span><b>${s[2]}</b><small>🪙${s[3]} · sende ${inv[s[0]] || 0}</small></button>`).join('')}</div><p class="mut small">🪙 kazanmak için: Ortak Bahçe'de hasat et, her gün günlük ödülü al.</p>`;
        else if (mode === 'renk') P.innerHTML = `<div class="card"><b>Duvar</b><div class="em-wax">${WALLS.map(c => `<button data-wall="${c}" style="background:${c}" class="${c === d.wall ? 'on' : ''}"></button>`).join('')}</div><b>Zemin</b><div class="em-wax">${FLOORS.map(c => `<button data-floor="${c}" style="background:${c}" class="${c === d.floor ? 'on' : ''}"></button>`).join('')}</div></div>`;
        else if (sel !== null) { const it = room[sel];
          P.innerHTML = it ? `<div class="card"><b>${SH[it.k][1]} ${SH[it.k][2]}</b> <small class="mut">${esc(nameOf(it.by))} koydu</small><div class="row2"><button class="btn sec" data-pick="1">Kaldır (envantere)</button><button class="btn sec" data-move="1">Taşı</button></div></div>`
            : `<div class="card"><b>Buraya ne koyalım?</b><div class="opts">${Object.entries(inv).filter(([, n]) => n > 0).map(([k, n]) => `<button class="chip" data-put="${k}">${SH[k] ? SH[k][1] : '❔'} ${n}</button>`).join('') || '<span class="mut small">Envanter boş — Mağaza\'dan al</span>'}</div></div>`; }
        else P.innerHTML = '<p class="mut small center">Bir kareye dokun: eşya yerleştir, taşı ya da kaldır. Alt 2 sıra zemin.</p>';
        const dy = $('#evDay', body); if (dy) dy.onclick = async () => { const r = await ref.child(`daily/${today}/${ME}`).transaction(v => v ? undefined : TS); if (r.committed) { ref.child('coins').transaction(v => (v || 0) + 5); toast('+5 🪙'); } };
      };
      let moving = null;
      body.onclick = async e => { const t = e.target;
        const m = t.closest('[data-evm]'); if (m) { mode = m.dataset.evm; draw(); return; }
        const c = t.closest('[data-c]'); if (c) { const i = +c.dataset.c; mode = 'oda';
          if (moving !== null && !(d.room || {})[i]) { const it = d.room[moving]; ref.child('room').update({ [i]:it, [moving]:null }); moving = null; sel = i; return; }
          sel = sel === i ? null : i; moving = null; draw(); return; }
        const b = t.closest('[data-buy]'); if (b) { const s = SH[b.dataset.buy]; if (!(await spendAt('ev/coins', s[3]))) return toast('Yeterli 🪙 yok'); ref.child('inv/' + s[0]).transaction(v => (v || 0) + 1); toast(s[1] + ' alındı'); vibrate(10); return; }
        const pu = t.closest('[data-put]'); if (pu && sel !== null) { const k = pu.dataset.put; if (!(await spendAt('ev/inv/' + k, 1))) return;
          ref.child('room/' + sel).set({ k, by:ME }); return; }
        if (t.closest('[data-pick]') && sel !== null) { const it = d.room[sel]; ref.child('room/' + sel).remove(); ref.child('inv/' + it.k).transaction(v => (v || 0) + 1); sel = null; return; }
        if (t.closest('[data-move]') && sel !== null) { moving = sel; toast('Boş bir kareye dokun'); return; }
        const wl = t.closest('[data-wall]'); if (wl) { ref.child('wall').set(wl.dataset.wall); return; }
        const fl = t.closest('[data-floor]'); if (fl) { ref.child('floor').set(fl.dataset.floor); return; }
      };
      R('ev/start').transaction(v => v ? undefined : TS).then(r => { if (r.committed) ref.child('coins').transaction(v => (v || 0) + 20); });
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-ev', { open });
})();
