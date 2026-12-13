// Seviye & Başarımlar: ikinizin ortak "çift seviyesi" (mesajlar, birlikte gün, oyun galibiyetleri, bahçe, evcil dost, keşif damgaları…) ve açılan başarımlar
(() => {
  const ACH = [ // [id, emoji, ad, açıklama, (st)=>bool]
    ['ilk100', '💬', 'Sohbet Kuşları', '1.000 mesaj', s => s.msg >= 1000], ['msg10k', '📚', 'Roman Yazdık', '10.000 mesaj', s => s.msg >= 10000], ['msg50k', '🏛️', 'Kütüphane', '50.000 mesaj', s => s.msg >= 50000],
    ['gun30', '🌱', 'İlk Ay', '30 gün birlikte', s => s.days >= 30], ['gun100', '💯', '100 Gün', '100 gün birlikte', s => s.days >= 100], ['gun365', '💍', 'Bir Yıl', '365 gün birlikte', s => s.days >= 365], ['gun1000', '✨', 'Bin Gün', '1.000 gün birlikte', s => s.days >= 1000],
    ['oyun10', '🎮', 'Oyuncu Çift', '10 oyun galibiyeti', s => s.wins >= 10], ['oyun100', '🏆', 'Şampiyonlar', '100 oyun galibiyeti', s => s.wins >= 100], ['oyun500', '👑', 'Efsane', '500 oyun galibiyeti', s => s.wins >= 500],
    ['bitki', '🌸', 'Bahçıvanlar', 'Lilyum 500 XP', s => s.plant >= 500], ['hasat1', '🧺', 'İlk Hasat', 'Bahçeden ilk hasat', s => s.harv >= 1], ['hasat50', '🚜', 'Çiftçiler', '50 hasat', s => s.harv >= 50],
    ['pet', '🐾', 'Dost Sahibi', 'Evcil dost sahiplendiniz', s => s.pet >= 0], ['pet100', '🦴', 'Bakıcılar', '100 bakım', s => s.pet >= 100],
    ['ev10', '🏡', 'Yuva', 'Evimiz\'e 10 eşya', s => s.ev >= 10], ['damga5', '🛂', 'Gezginler', '5 keşif damgası', s => s.stamp >= 5], ['damga25', '🌍', 'Kaşifler', '25 keşif damgası', s => s.stamp >= 25],
    ['gizem', '🕵️', 'Dedektifler', 'Bir gizem vakası çözdünüz', s => s.gizem >= 1], ['gizem4', '🔍', 'Sherlock & Watson', 'Tüm vakalar çözüldü', s => s.gizem >= 4],
    ['hikaye', '📸', 'Hikâyeciler', '50 hikâye', s => s.story >= 50], ['kutla', '🎉', 'Kutlamacılar', '5 kutlama kartı', s => s.kutla >= 5], ['gece', '🌙', 'Gece Kuşları', '10 gece mektubu okundu', s => s.gece >= 10],
    ['hediye', '🎁', 'Hediyeci', '5 hediye kutusu', s => s.hediye >= 5], ['sinav', '🍀', 'Uğur Böcekleri', '10 kez bol şans', s => s.luck >= 10], ['uyku', '😴', 'Uykucular', '30 gece kaydı', s => s.uyku >= 30]];
  const xpOf = s => Math.round(s.msg * 1 + s.days * 10 + s.wins * 25 + s.plant + s.harv * 15 + Math.max(0, s.pet) * 4 + s.ev * 10 + s.stamp * 40 + s.gizem * 60 + s.story * 8 + s.kutla * 30 + s.gece * 20 + s.hediye * 30 + s.luck * 10 + s.uyku * 3);
  const lvlOf = xp => { let l = 1; while (100 * l * l <= xp) l++; return l; }; // L seviyesi için 100·(L-1)² XP
  const TITLES = ['Yeni Tanışanlar', 'Flörtöşler', 'Sevgililer', 'Ruh Eşleri', 'Ayrılmazlar', 'Efsane Çift', 'Sonsuzluk'];
  async function stats(){
    const g = p => R(p).once('value').then(s => s.val()).catch(() => null);
    const [w, sp, pl, kil, pet, ev, pas, gz, sa, kt, gc, hd, sn, uy] = await Promise.all(['games/_wins', 'special/core', 'plant', 'bahce/kiler', 'pet', 'ev/room', 'pasaport/weeks', 'gizem', 'storyArchive', 'kutlama/cards', 'gece', 'hediye', 'sinav/exams', 'uyku'].map(g));
    let wins = 0; Object.values(w || {}).forEach(o => Object.values(o || {}).forEach(n => wins += +n || 0));
    let stamp = 0; Object.values(pas || {}).forEach(x => Object.values(x.p || {}).forEach(p => { if (p.arda && p.yagmur) stamp++; }));
    let luck = 0; Object.values(sn || {}).forEach(x => luck += Object.keys(x.luck || {}).length);
    return { msg:typeof MSGS !== 'undefined' ? MSGS.filter(m => m.type !== 'system').length : 0, days:sp && sp.together ? Math.max(0, dDiff(parseD(sp.together), today0())) : 0, wins, plant:(pl || {}).xp || 0,
      harv:Object.values(kil || {}).reduce((a, b) => a + b, 0), pet:pet && pet.kind ? pet.care || 0 : -1, ev:Object.keys(ev || {}).length, stamp, gizem:Object.values(gz || {}).filter(x => x.win).length,
      story:Object.keys(sa || {}).length, kutla:Object.keys(kt || {}).length, gece:Object.values(gc || {}).filter(x => x.opened).length, hediye:Object.keys(hd || {}).length, luck, uyku:Object.keys((uy || {})[ME] || {}).length };
  }
  function open(){
    openPage('🏅 Seviye & Başarımlar', async (body, onClean) => { let alive = true; onClean(() => alive = false);
      body.innerHTML = '<p class="mut center">Hesaplanıyor…</p>';
      const s = await stats(), xp = xpOf(s), L = lvlOf(xp), lo = 100 * (L - 1) ** 2, hi = 100 * L * L;
      const got = (await R('seviye/ach').once('value')).val() || {}; if (!alive) return; const fresh = [];
      ACH.forEach(a => { if (a[4](s) && !got[a[0]]) { got[a[0]] = Date.now(); fresh.push(a); R('seviye/ach/' + a[0]).transaction(v => v || Date.now()); } });
      if (fresh.length) { confetti(['🏅', '✨', '🎉'], 30); toast('🏅 Yeni: ' + fresh.map(a => a[2]).join(', '), 3500); }
      body.innerHTML = `<div class="card sv-head"><div class="sv-lv">${L}</div><div style="flex:1"><b>${esc(TITLES[Math.min(TITLES.length - 1, Math.floor((L - 1) / 3))])}</b><small class="mut" style="display:block">${xp.toLocaleString('tr-TR')} XP · sonraki seviyeye ${(hi - xp).toLocaleString('tr-TR')}</small><div class="sn-bar"><i style="width:${(xp - lo) / (hi - lo) * 100}%"></i></div></div></div>
        <div class="sv-stats">${[['💬', s.msg, 'mesaj'], ['📅', s.days, 'gün'], ['🏆', s.wins, 'galibiyet'], ['🧺', s.harv, 'hasat'], ['🛂', s.stamp, 'damga'], ['📸', s.story, 'hikâye']].map(([e, n, t]) => `<div><span>${e}</span><b>${(+n || 0).toLocaleString('tr-TR')}</b><small>${t}</small></div>`).join('')}</div>
        <div class="section-title">Başarımlar · ${Object.keys(got).filter(k => ACH.some(a => a[0] === k)).length}/${ACH.length}</div>
        <div class="sv-ach">${ACH.map(a => `<div class="${got[a[0]] ? 'on' : ''}"><span>${got[a[0]] ? a[1] : '🔒'}</span><b>${esc(a[2])}</b><small>${esc(a[3])}</small></div>`).join('')}</div>
        <p class="mut small">XP; mesajlar, birlikte geçen günler, oyunlar ve Birlikte+ özelliklerinden gelir. Eski Rozetler sayfası da yerinde duruyor.</p>`;
    });
  }
  LILY.register('c-seviye', { open, stats });
})();
