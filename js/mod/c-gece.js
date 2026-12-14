// Gece Mektupları: birbirinize sırayla açılan mektuplar biriktirin. Her gece 22:00–05:00 arası sadece BİR mektup açılabilir (sıradaki). Gündüz kilitli.
(() => {
  const isNight = () => { const h = new Date(now()).getHours(); return h >= 22 || h < 5; };
  const nightKey = () => { const d = new Date(now()); if (d.getHours() < 5) d.setDate(d.getDate() - 1); return ymd(d); };
  function open(){
    openPage('🌙 Gece Mektupları', (body, onClean) => {
      const ref = R('gece'); let d = {}, reading = null;
      const draw = () => {
        if (reading) { const x = d[reading]; body.innerHTML = `<div class="gc-letter"><small>${esc(nameOf(x.by))} · ${new Date(x.ts).toLocaleDateString('tr-TR')}</small><div class="gc-tx">${esc(x.text || '🔒 Mühürlü').replace(/\n/g, '<br>')}</div><small>🌙 ${new Date(x.opened || now()).toLocaleString('tr-TR')} gecesi açıldı</small></div><button class="btn sec full" id="gcBack">Geri</button>`; return; }
        const L = Object.entries(d).sort((a, b) => a[1].ts - b[1].ts);
        const forMe = L.filter(([, x]) => x.to === ME), queue = forMe.filter(([, x]) => !x.opened), opened = forMe.filter(([, x]) => x.opened);
        const tonight = opened.find(([, x]) => x.night === nightKey());
        const sent = L.filter(([, x]) => x.by === ME);
        body.innerHTML = `<div class="card gc-hero center"><div style="font-size:44px">${isNight() ? '🌙' : '☀️'}</div>
            ${tonight ? `<b>Bu gecenin mektubunu açtın</b><button class="btn sec full" data-read="${esc(tonight[0])}">Tekrar oku</button>`
              : queue.length ? (isNight() ? `<b>Seni bekleyen ${queue.length} mektup var</b><button class="btn pink full" id="gcOpen">✉️ Bu gecenin mektubunu aç</button>` : `<b>${queue.length} mektup bekliyor</b><p class="mut small">Gece 22:00'de bu gecenin mektubu açılabilir olacak</p>`)
              : `<b>Bekleyen mektup yok</b><p class="mut small">${esc(nameOf(PARTNER))} sana gece mektubu yazınca burada sıraya girer</p>`}</div>
          <div class="card"><b>✍️ ${esc(nameOf(PARTNER))} için yaz</b><textarea id="gcT" rows="5" maxlength="3000" placeholder="Bir gece okusun diye…"></textarea><button class="btn pink full" id="gcSend">Sıraya ekle</button>
            <p class="mut small">Sırada ${sent.filter(([, x]) => !x.opened).length} mektubun var · ${sent.filter(([, x]) => x.opened).length} tanesi okundu</p></div>
          ${opened.length ? `<div class="section-title">Okuduklarım</div>${opened.reverse().map(([id, x]) => `<button class="cs-it" data-read="${esc(id)}" style="width:100%"><span>✉️ ${new Date(x.opened).toLocaleDateString('tr-TR', { day:'numeric', month:'long' })} gecesi</span><small class="mut">${esc((x.text || '🔒').slice(0, 30))}…</small></button>`).join('')}` : ''}`;
      };
      body.onclick = async e => { const t = e.target;
        if (t.id === 'gcBack') { reading = null; draw(); return; }
        const r = t.closest('[data-read]'); if (r) { reading = r.dataset.read; draw(); return; }
        if (t.id === 'gcSend') { const x = $('#gcT', body).value.trim(); if (x.length < 2) return; let sealed = null; try { const r = await workerCall('/tl', { op:'seal', mode:'night', data:x.slice(0, 3000) }); if (r && r.sealed) sealed = r.sealed; } catch(err) {}
          await ref.push(sealed ? { by:ME, to:PARTNER, text:null, sealed, ts:TS } : { by:ME, to:PARTNER, text:x.slice(0, 3000), ts:TS }); toast('🌙 Sıraya eklendi'); $('#gcT', body).value = '';
          pushTo(PARTNER, { title:'🌙 Gece mektubu', body:`${nameOf(ME)} sana bir gece mektubu yazdı — gece 22:00'den sonra açabilirsin`, tag:'gece', url:'./' }); return; }
        if (t.id === 'gcOpen') { if (!isNight()) return toast('Gece 22:00\'yi bekle 🌙'); const q = Object.entries(d).filter(([, x]) => x.to === ME && !x.opened).sort((a, b) => a[1].ts - b[1].ts)[0]; if (!q) return;
          const nk = nightKey(); if (Object.values(d).some(x => x.to === ME && x.night === nk)) return toast('Bu gece zaten açtın');
          let txt = q[1].text; if (q[1].sealed && !txt) { try { const r = await workerCall('/tl', { op:'open', mode:'night', sealed:q[1].sealed }); if (!r || !r.ok) throw new Error((r && r.error) || 'açılamadı'); txt = r.data; } catch(err) { return toast('Mektup açılamadı: ' + err.message); } }
          await ref.child(q[0]).update({ opened:now(), night:nk, text:txt, sealed:null }); reading = q[0]; confetti(['🌙', '✨', '💌'], 18);
          pushTo(q[1].by, { title:'💌 Gece mektubun okundu', body:`${nameOf(ME)} bu gece mektubunu açtı`, tag:'gece', url:'./' }); return; }
      };
      const cb = ref.on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-gece', { open });
})();
