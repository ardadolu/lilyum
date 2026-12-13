// Birlikte Dokun: ikiniz aynı anda ekrana basınca iki telefon titrer, parmaklar birleşir. Diğerinin dokunduğu yer ışık olarak görünür.
(() => { LILY.register('c-dokun', { open(){
  openPage('🫴 Birlikte Dokun', (body, onClean) => {
    const ref = R('touch'); let d = {}, me = null, last = 0, met = false;
    body.innerHTML = `<div class="tch" id="tch"><p class="mut center" id="tchT">Ekrana basılı tut. ${esc(nameOf(PARTNER))} de aynı anda basınca ikiniz de hissedeceksiniz 💞</p><button class="btn sec" id="tchI">📣 Çağır</button></div>`;
    const el = $('#tch', body), T = $('#tchT', body);
    const pos = e => { const r = el.getBoundingClientRect(); return { x:Math.round((e.clientX - r.left) / r.width * 1000) / 1000, y:Math.round((e.clientY - r.top) / r.height * 1000) / 1000 }; };
    const send = (p, force) => { if (!force && Date.now() - last < 120) return; last = Date.now(); ref.child(ME).set(p ? Object.assign({ ts:TS }, p) : null); };
    el.onpointerdown = e => { if (e.target.closest('button')) return; el.setPointerCapture(e.pointerId); me = pos(e); send(me, true); draw(); };
    el.onpointermove = e => { if (!me) return; me = pos(e); send(me); draw(); };
    el.onpointerup = el.onpointercancel = () => { me = null; send(null, true); met = false; draw(); };
    $('#tchI', body).onclick = () => { pushTo(PARTNER, { title:'🫴 Birlikte Dokun', body:`${nameOf(ME)} ekrana dokunuyor, sen de dokun 💞`, tag:'touch', url:'./' }, { force:true }); toast('📣 Çağrıldı'); };
    const draw = () => { $$('.tch-dot', el).forEach(x => x.remove()); const his = d[PARTNER] && Date.now() - 0 ? d[PARTNER] : null;
      [[me, 'me'], [his, 'his']].forEach(([p, c]) => { if (!p) return; const i = document.createElement('i'); i.className = 'tch-dot ' + c; i.style.left = p.x * 100 + '%'; i.style.top = p.y * 100 + '%'; el.appendChild(i); });
      if (me && his) { const dist = Math.hypot(me.x - his.x, me.y - his.y); T.textContent = dist < .08 ? '💞 Parmaklarınız birleşti!' : '💗 İkiniz de dokunuyorsunuz'; if (!met) { met = true; vibrate([60, 40, 120]); confetti(['💗', '💞', '✨'], 14); } if (dist < .08) vibrate(25); }
      else T.textContent = me ? `${nameOf(PARTNER)} bekleniyor…` : his ? `${nameOf(PARTNER)} dokunuyor — sen de bas!` : `Ekrana basılı tut. ${nameOf(PARTNER)} de aynı anda basınca ikiniz de hissedeceksiniz 💞`; };
    const cb = ref.on('value', s => { const old = d[PARTNER]; d = s.val() || {}; if (d[PARTNER] && !old) vibrate(30); draw(); });
    onClean(() => { ref.off('value', cb); ref.child(ME).remove(); });
  });
} }); })();
