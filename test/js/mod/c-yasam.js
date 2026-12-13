// Yaşam Paketi: ortak alışveriş listesi, ortak yapılacaklar, harcama paylaşımı (kim kime ne kadar borçlu), "Beni Tanı" bilgi kartı (beden, sevdikleri, alerjiler)
(() => {
  const TABS = [['alis', '🛒 Alışveriş'], ['yap', '📝 Yapılacak'], ['para', '💸 Harcama'], ['kart', '🪪 Beni Tanı']];
  const CARD = [['beden', '👕 Beden (üst/alt)'], ['ayak', '👟 Ayakkabı no'], ['yuzuk', '💍 Yüzük ölçüsü'], ['renk', '🎨 Sevdiği renk'], ['cicek', '💐 Sevdiği çiçek'], ['yemek', '🍝 Sevdiği yemek'],
    ['tatli', '🍰 Sevdiği tatlı'], ['icecek', '☕ Kahve/çay siparişi'], ['koku', '🌸 Sevdiği koku/parfüm'], ['alerji', '⚠️ Alerji / sevmedikleri'], ['hediye', '🎁 Hediye fikirleri'], ['not', '📌 Diğer']];
  const money = n => (Math.round(n * 100) / 100).toLocaleString('tr-TR', { minimumFractionDigits:0, maximumFractionDigits:2 }) + ' ₺';
  function open(tab){
    tab = tab || 'alis';
    openPage('🧺 Yaşam Paketi', (body, onClean) => {
      const ref = R('yasam'); let d = {};
      const list = (k, ph) => { const L = Object.entries(d[k] || {}).sort((a, b) => (!!a[1].ok - !!b[1].ok) || a[1].ts - b[1].ts);
        return `<div class="row2"><input id="ysI" maxlength="60" placeholder="${ph}"><button class="btn pink" id="ysA">Ekle</button></div>
          ${L.map(([id, x]) => `<label class="sn-it ${x.ok ? 'ok' : ''}"><input type="checkbox" data-ok="${esc(id)}" ${x.ok ? 'checked' : ''}> <span>${esc(x.t)}${x.q ? ` <small class="mut">×${esc(x.q)}</small>` : ''} <small class="mut">· ${esc(nameOf(x.by))}</small></span><button class="mini-btn" data-del="${esc(id)}">✕</button></label>`).join('') || '<p class="mut small center">Liste boş</p>'}
          ${L.some(([, x]) => x.ok) ? '<button class="btn sec full" id="ysClr">✓ İşaretlileri temizle</button>' : ''}`; };
      const draw = () => {
        let h = `<div class="seg">${TABS.map(([k, t]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>`;
        if (tab === 'alis') h += list('alis', 'ör. Süt ×2');
        else if (tab === 'yap') h += list('yap', 'ör. Bilet al, faturayı öde');
        else if (tab === 'para') { const E = Object.entries(d.para || {}).sort((a, b) => b[1].ts - a[1].ts); let bal = 0; // + ise partner bana borçlu
          E.forEach(([, x]) => { const share = x.split === 'tam' ? x.n : x.n / 2; bal += x.by === ME ? share : -share; });
          h += `<div class="card center"><small class="mut">Durum</small><h3 style="margin:4px 0">${Math.abs(bal) < .01 ? '🤝 Ödeştiniz' : bal > 0 ? `${esc(nameOf(PARTNER))} sana ${money(bal)} borçlu` : `Sen ${esc(nameOf(PARTNER))}'a ${money(-bal)} borçlusun`}</h3>${Math.abs(bal) >= .01 ? '<button class="mini-btn" id="ysSettle">🤝 Ödeştik (sıfırla)</button>' : ''}</div>
            <div class="card"><input id="ysT" maxlength="40" placeholder="Ne için? (ör. Bilet)"><div class="row2"><input id="ysN" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Tutar ₺"><select id="ysS"><option value="yari">Yarı yarıya</option><option value="tam">Hepsi onun payı</option></select></div><button class="btn pink full" id="ysP">Ben ödedim — ekle</button></div>
            ${E.slice(0, 60).map(([id, x]) => `<div class="cs-it"><span>${x.settle ? '🤝 Ödeşme' : esc(x.t)} <small class="mut">· ${esc(nameOf(x.by))} · ${new Date(x.ts).toLocaleDateString('tr-TR')}${x.split === 'tam' ? ' · tamamı' : ''}</small></span><b>${x.settle ? '' : money(x.n)}</b><button class="mini-btn" data-pdel="${esc(id)}">✕</button></div>`).join('')}`; }
        else { const C = d.kart || {};
          h += ['arda', 'yagmur'].sort(u => u === ME ? 1 : -1).map(u => `<div class="card"><b>${u === ME ? '✏️ Benim kartım' : '🪪 ' + esc(nameOf(u))}</b>${CARD.map(([k, t]) => u === ME
            ? `<label class="small mut" style="display:block;margin-top:6px">${t}</label><input data-kk="${k}" maxlength="120" value="${esc((C[u] || {})[k] || '')}">`
            : ((C[u] || {})[k] ? `<div class="ys-kv"><small class="mut">${t}</small><span>${esc(C[u][k])}</span></div>` : '')).join('')}${u === ME ? '<p class="mut small">Yazdıkça kaydedilir.</p>' : (Object.keys(C[u] || {}).length ? '' : '<p class="mut small">Henüz doldurmadı</p>')}</div>`).join(''); }
        body.innerHTML = h;
      };
      body.onclick = e => { const t = e.target;
        const tb = t.closest('[data-tab]'); if (tb) { tab = tb.dataset.tab; draw(); return; }
        if (t.id === 'ysA') { const v = $('#ysI', body).value.trim(); if (!v) return; const m = v.match(/^(.*?)\s*[×x]\s*(\d+)$/i); ref.child(tab).push({ t:(m ? m[1] : v).slice(0, 60), q:m ? m[2] : null, by:ME, ts:Date.now() });
          if (tab === 'alis') pushTo(PARTNER, { title:'🛒 Alışveriş listesi', body:`${nameOf(ME)} ekledi: ${v}`, tag:'yasam', url:'./' }); return; }
        const dl = t.closest('[data-del]'); if (dl) { ref.child(tab + '/' + dl.dataset.del).remove(); return; }
        if (t.id === 'ysClr') { Object.entries(d[tab] || {}).forEach(([id, x]) => x.ok && ref.child(tab + '/' + id).remove()); return; }
        if (t.id === 'ysP') { const n = parseFloat(String($('#ysN', body).value).replace(',', '.')); if (!(n > 0)) return toast('Tutar gir');
          ref.child('para').push({ t:$('#ysT', body).value.trim().slice(0, 40) || 'Harcama', n:Math.round(n * 100) / 100, split:$('#ysS', body).value, by:ME, ts:Date.now() }); toast('Eklendi'); return; }
        if (t.id === 'ysSettle') { armOnce(t, () => { const E = Object.values(d.para || {}); let bal = 0; E.forEach(x => { const s = x.split === 'tam' ? x.n : x.n / 2; bal += x.by === ME ? s : -s; });
          ref.child('para').push({ settle:1, t:'Ödeşme', n:Math.abs(bal) * 2, split:'yari', by:bal > 0 ? PARTNER : ME, ts:Date.now() }); }); return; }
        const pd = t.closest('[data-pdel]'); if (pd) { armOnce(pd, () => ref.child('para/' + pd.dataset.pdel).remove()); return; }
      };
      body.onchange = e => { const ok = e.target.closest('[data-ok]'); if (ok) ref.child(`${tab}/${ok.dataset.ok}/ok`).set(ok.checked || null); };
      let kt; body.oninput = e => { const k = e.target.dataset.kk; if (!k) return; clearTimeout(kt); const v = e.target.value.trim().slice(0, 120); kt = setTimeout(() => ref.child(`kart/${ME}/${k}`).set(v || null), 500); };
      const cb = ref.on('value', s => { d = s.val() || {}; if (tab === 'kart' && document.activeElement && document.activeElement.dataset && document.activeElement.dataset.kk) return; draw(); });
      onClean(() => ref.off('value', cb));
    });
  }
  LILY.register('c-yasam', { open });
})();
