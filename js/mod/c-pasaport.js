// Keşif Pasaportu: her hafta 3 yeni keşif görevi (yeni yemek, yeni yer, yeni müzik türü…). İkiniz de fotoğrafla kanıtlayınca pasaporta damga basılır.
(() => {
  const POOL = registerContent('kesif', { t:'🧭 Keşif görevleri', d:'Keşif Pasaportu\'nda haftalık çıkan görevler', arr:[
    'Hiç denemediğin bir yemeği dene', 'Şehrinde hiç gitmediğin bir sokağa git', 'Hiç dinlemediğin bir müzik türünden 3 şarkı dinle', 'Yeni bir kafe keşfet', 'Bir müzeye ya da sergiye git',
    'Gün doğumunu ya da batımını izle', 'Hiç okumadığın bir türde kitaptan 10 sayfa oku', 'Yeni bir tarif pişir', 'Bir parkta 20 dakika yürü ve en güzel ağacı çek', 'Bir pazara git, yeni bir meyve al',
    'Hiç izlemediğin bir ülkenin filmini izle', 'Yabancı bir dilde 5 kelime öğren', 'Bir sokak hayvanına yemek ver', 'Gökyüzünün fotoğrafını çek', 'Yeni bir oyun dene',
    'Bir kitapçıda 15 dakika gez', 'Hiç içmediğin bir içecek dene', 'Şehrinin en yüksek noktasından manzara çek', 'Eski bir fotoğrafını yeniden aynı yerde çek', 'Bir belgesel izle',
    'Yeni bir el işi dene (çizim, origami…)', 'Bir yerel lezzeti tat', 'Hiç gitmediğin bir semte otobüsle git', 'Bir çiçek al', 'Şehrinde tarihi bir yapıyı ziyaret et',
    'Yeni bir podcast bölümü dinle', 'Kendine yeni bir sabah rutini dene', 'Bir arkadaşına uzun zamandır söylemediğin bir şey söyle', 'Bir kütüphaneye git', 'Gece yıldızları çek'] });
  const pick = wk => { const seed = [...wk].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const P = POOL.slice(), out = []; let s = seed; while (out.length < 3 && P.length) { s = (s * 1103515245 + 12345) >>> 0; out.push(P.splice(s % P.length, 1)[0]); } return out; };
  function open(){
    openPage('🧭 Keşif Pasaportu', (body, onClean) => {
      const ref = R('pasaport'); let d = {}; const wk = weekKey(new Date(now()));
      const draw = () => { const W = (d.weeks || {})[wk] || {}, tasks = W.tasks || pick(wk);
        const stamps = Object.entries(d.weeks || {}).flatMap(([w, x]) => (x.tasks || []).map((t, i) => ({ w, t, i, p:(x.p || {})[i] || {} }))).filter(s => s.p.arda && s.p.yagmur);
        body.innerHTML = `<div class="card pp-head"><div><small class="mut">Bu haftanın keşifleri</small><b style="display:block">${esc(wk)}</b></div><span class="pp-n">🛂 ${stamps.length} damga</span></div>
          ${tasks.map((t, i) => { const p = (W.p || {})[i] || {}; const both = p.arda && p.yagmur;
            return `<div class="card pp-t ${both ? 'done' : ''}"><b>${both ? '✅' : '🧭'} ${esc(t)}</b><div class="pp-ph">${['arda', 'yagmur'].map(u => p[u] ? `<img src="${esc(cldThumb(p[u].u, 300))}" data-big="${esc(p[u].u)}" alt=""><small>${esc(nameOf(u))}</small>` : `<span class="pp-empty">${u === ME ? `<label>📷 Kanıtla<input type="file" accept="image/*" data-up="${i}" hidden></label>` : esc(nameOf(u)) + ' bekleniyor'}</span>`).join('')}</div></div>`; }).join('')}
          ${stamps.length ? `<div class="section-title">Pasaport</div><div class="pp-stamps">${stamps.map(s => `<div class="pp-st" title="${esc(s.t)}"><span>${['🗺️', '🍜', '🎵', '☕', '🏛️', '🌅', '📖', '🌳', '⭐'][(s.t.length + s.i) % 9]}</span><small>${esc(s.t.slice(0, 26))}</small><i>${esc(s.w)}</i></div>`).join('')}</div>` : ''}
          <p class="mut small">Görevleri Ayarlar → İçerikleri düzenle → Keşif görevleri'nden değiştirebilirsiniz.</p>`; };
      body.onclick = e => { const b = e.target.closest('[data-big]'); if (b) showImg(b.dataset.big); };
      body.onchange = async e => { const i = e.target.dataset.up; if (i === undefined || !e.target.files[0]) return; toast('Yükleniyor…');
        try { const u = await cloudUpload(await shrinkImage(e.target.files[0])); const W = (d.weeks || {})[wk] || {};
          await ref.child(`weeks/${wk}`).update({ tasks:W.tasks || pick(wk), [`p/${i}/${ME}`]:{ u, ts:Date.now() } });
          const p = ((W.p || {})[i] || {}); if (p[PARTNER]) { confetti(['🛂', '🧭', '✨'], 26); toast('🛂 Damga basıldı!'); } else pushTo(PARTNER, { title:'🧭 Keşif', body:`${nameOf(ME)} bir keşif görevini tamamladı — sıra sende`, tag:'kesif', url:'./' });
        } catch(err) { toast('Yüklenemedi: ' + err.message); } };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-pasaport', { open });
})();
