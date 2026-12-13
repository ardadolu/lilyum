// El yazısı mektup: parmakla yaz (çizgiler vektör olarak saklanır), kâğıt türü, balmumu mühür rengi/harfi; açarken mühür kırılır. Yazılı mektup özelliği (Mektuplar) aynen kalır.
(() => {
  const PAPERS = { cizgili:['Çizgili', '#fffdf6'], eski:['Eski kâğıt', '#f1e2c4'], pembe:['Pembe', '#ffe3ef'], gece:['Gece', '#1b2a5c'] }, WAX = ['#9b1c31', '#2f4f9b', '#2e7d4f', '#6a3fa0', '#b8860b'];
  function paperBg(k){ const c = PAPERS[k] ? PAPERS[k][1] : '#fffdf6'; return k === 'cizgili' ? `repeating-linear-gradient(transparent 0 31px,#c8d6f0 31px 32px),${c}` : c; }
  function hub(){
    openPage('✒️ El Yazısı Mektuplar', (body, onClean) => {
      const ref = R('elmektup'); let d = {};
      const draw = () => { const list = Object.entries(d).sort((a, b) => b[1].ts - a[1].ts);
        body.innerHTML = `<button class="btn pink full" id="emNew">✍️ Yeni el yazısı mektup</button>${list.map(([id, x]) => `<button class="em-env ${x.opened || x.by === ME ? 'op' : ''}" data-id="${esc(id)}"><i class="em-seal" style="background:${esc(x.wax)}">${esc(x.ch || '♥')}</i><span><b>${x.by === ME ? 'Gönderdiğin' : esc(nameOf(x.by)) + "'dan"}</b><small>${fmtDate(new Date(x.ts))}${x.opened ? ' · açıldı' : x.by === ME ? ' · henüz açılmadı' : ' · mühürlü'}</small></span></button>`).join('') || '<p class="mut center" style="margin-top:20px">Henüz mektup yok</p>'}`;
        $('#emNew', body).onclick = write; };
      body.onclick = e => { const x = e.target.closest('[data-id]'); if (x) read(x.dataset.id, d[x.dataset.id]); };
      const cb = ref.limitToLast(40).on('value', s => { d = s.val() || {}; draw(); }); onClean(() => ref.off('value', cb));
    });
  }
  function write(){
    openPage('✍️ Mektup yaz', (body) => {
      let paper = 'cizgili', wax = WAX[0], ch = (nameOf(ME)[0] || 'A').toLocaleUpperCase('tr'), color = '#1d1d4f', strokes = [], cur = null;
      body.innerHTML = `<div class="seg" id="emP">${Object.entries(PAPERS).map(([k, [n]]) => `<button data-p="${k}" class="${k === paper ? 'on' : ''}">${n}</button>`).join('')}</div>
        <div class="em-paper" id="emPaper"><canvas id="emC"></canvas></div>
        <div class="row2" style="margin-top:8px"><button class="btn sec" id="emU">↶ Geri al</button><button class="btn sec" id="emClr">Temizle</button></div>
        <div class="em-wax"><span class="mut small">Mühür:</span>${WAX.map(c => `<button data-w="${c}" style="background:${c}" class="${c === wax ? 'on' : ''}"></button>`).join('')}<input id="emCh" maxlength="1" value="${esc(ch)}" style="width:44px;text-align:center"></div>
        <button class="btn pink full" id="emSend" style="margin-top:10px">Mühürle ve gönder</button>`;
      const P = $('#emPaper', body), cv = $('#emC', body), x = cv.getContext('2d'), W = 340, H = 460, dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; x.scale(dpr, dpr); cv.style.touchAction = 'none';
      const setPaper = () => { P.style.background = paperBg(paper); color = paper === 'gece' ? '#f4e7a1' : '#1d1d4f'; redraw(); };
      const redraw = () => { x.clearRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round'; strokes.forEach(s => { x.strokeStyle = s.c; x.lineWidth = 2.6; x.beginPath(); s.p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }); };
      const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W * 10) / 10, Math.round((e.clientY - r.top) / r.height * H * 10) / 10]; };
      cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); cur = { c:color, p:[pt(e)] }; strokes.push(cur); };
      cv.onpointermove = e => { if (!cur) return; const q = pt(e), l = cur.p[cur.p.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 1.5) { cur.p.push(q); redraw(); } };
      cv.onpointerup = cv.onpointercancel = () => { cur = null; };
      $('#emP', body).onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; paper = b.dataset.p; $$('#emP button', body).forEach(y => y.classList.toggle('on', y === b)); setPaper(); };
      $('.em-wax', body).onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; wax = b.dataset.w; $$('.em-wax [data-w]', body).forEach(y => y.classList.toggle('on', y === b)); };
      $('#emU', body).onclick = () => { strokes.pop(); redraw(); }; $('#emClr', body).onclick = () => { strokes = []; redraw(); };
      $('#emSend', body).onclick = async () => { if (!strokes.length) { toast('Önce bir şeyler yaz'); return; } const data = JSON.stringify(strokes.map(s => ({ c:s.c, p:s.p.map(([a, b]) => [Math.round(a), Math.round(b)]) })));
        if (data.length > 380000) { toast('Mektup çok uzun — biraz kısalt'); return; }
        await R('elmektup').push({ by:ME, paper, wax, ch:($('#emCh', body).value || ch).slice(0, 1), s:data, ts:TS }); toast('💌 Mühürlendi ve gönderildi'); pushTo(PARTNER, { title:'✒️ El yazısı mektup', body:`${nameOf(ME)} sana mühürlü bir mektup gönderdi`, tag:'letter', url:'./' }, { force:true }); hub(); };
      setPaper();
    }, { back:hub });
  }
  function read(id, m){
    openPage('💌 Mektup', body => {
      body.innerHTML = `<div class="em-read" id="emR" style="background:${paperBg(m.paper)}"><canvas id="emC"></canvas>${!m.opened && m.by !== ME ? `<button class="em-bigseal" id="emSeal" style="background:${esc(m.wax)}">${esc(m.ch || '♥')}<small>Mührü kır</small></button>` : ''}</div><p class="mut small center">${esc(nameOf(m.by))} · ${fmtDate(new Date(m.ts))}</p>`;
      const cv = $('#emC', body), x = cv.getContext('2d'), W = 340, H = 460, dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; x.scale(dpr, dpr);
      let strokes = []; try { strokes = JSON.parse(m.s || '[]'); } catch(e) {}
      const anim = () => { x.lineCap = x.lineJoin = 'round'; let i = 0; const step = () => { for (let k = 0; k < 3 && i < strokes.length; k++, i++) { const s = strokes[i]; x.strokeStyle = s.c; x.lineWidth = 2.6; x.beginPath(); s.p.forEach(([a, b], j) => j ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); } if (i < strokes.length) requestAnimationFrame(step); }; step(); };
      const seal = $('#emSeal', body);
      if (seal) seal.onclick = () => { seal.classList.add('break'); vibrate([20, 40, 60]); setTimeout(() => { seal.remove(); anim(); }, 650); R(`elmektup/${id}/opened`).set(TS); pushTo(m.by, { title:'💌 Mektubun açıldı', body:`${nameOf(ME)} mektubunu okudu`, tag:'letter', url:'./' }); };
      else anim();
    }, { back:hub });
  }
  LILY.register('c-mektup', { open:hub });
})();
