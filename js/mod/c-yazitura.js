// Ortak yazı-tura ve zar: sonucu biri atar, ikinizde aynı anda canlı görünür; geçmiş tutulur.
(() => { LILY.register('c-yazitura', { open(){
  openPage('🪙 Yazı-Tura & Zar', (body, onClean) => {
    const ref = R('yazitura'); let d = {}, lastSeen = null;
    const draw = (anim) => { const c = d.cur || {}, h = Object.values(d.hist || {}).sort((a, b) => b.ts - a.ts).slice(0, 10);
      body.innerHTML = `<input id="ytQ" maxlength="80" placeholder="Neye karar veriyoruz? (isteğe bağlı)" value="${esc(c.q || '')}"><div class="yt-res ${anim ? 'spin' : ''}">${c.kind === 'coin' ? (c.v ? '🦅<b>Yazı</b>' : '🌕<b>Tura</b>') : c.kind === 'dice' ? `<span class="dice-big">${(c.v || []).map(x => DICE_F[x]).join(' ')}</span><b>${(c.v || []).reduce((a, b) => a + b, 0)}</b>` : '<span class="mut">Hadi at!</span>'}</div>${c.by ? `<p class="mut small center">${esc(nameOf(c.by))} attı${c.q ? ' · ' + esc(c.q) : ''}</p>` : ''}
        <div class="row2"><button class="btn pink" id="ytC">🪙 Yazı-Tura</button><button class="btn sec" id="ytD">🎲 Zar</button></div><button class="btn ghost full" id="ytD2" style="margin-top:6px">🎲🎲 İki zar</button>
        <div class="section-title" style="padding:14px 2px 6px">Geçmiş</div>${h.map(x => `<div class="cs-it"><span>${x.kind === 'coin' ? (x.v ? 'Yazı' : 'Tura') : (x.v || []).join('+')}${x.q ? ' · ' + esc(x.q) : ''}</span><small class="mut">${esc(nameOf(x.by))} ${fmtTime(x.ts)}</small></div>`).join('')}`;
      const throwIt = (kind, n) => { const v = kind === 'coin' ? (Math.random() < .5 ? 1 : 0) : Array.from({ length:n }, () => 1 + Math.floor(Math.random() * 6)), o = { kind, v, by:ME, q:$('#ytQ', body).value.trim().slice(0, 80) || null, ts:TS, id:Math.random().toString(36).slice(2) }; ref.child('cur').set(o); ref.child('hist').push(o); };
      $('#ytC', body).onclick = () => throwIt('coin'); $('#ytD', body).onclick = () => throwIt('dice', 1); $('#ytD2', body).onclick = () => throwIt('dice', 2); };
    const cb = ref.on('value', s => { d = s.val() || {}; const id = (d.cur || {}).id; const anim = lastSeen !== null && id !== lastSeen; lastSeen = id || ''; draw(anim); if (anim) vibrate(30); }); onClean(() => ref.off('value', cb));
  });
} }); })();
