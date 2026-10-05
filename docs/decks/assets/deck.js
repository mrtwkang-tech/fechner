/* ─────────────────────────────────────────────────────────────────────
   Deck shell runtime — shared by every deck in this folder.

   Views    scroll (default) · present (P or F5, arrows / space to move, Esc to leave)
   Editing  E toggles edit mode: click any text on a slide and type.
            Ctrl/⌘ + S (or the Save button) downloads the edited HTML —
            put it back in this folder, over the old file.
   Charts   Elements with [data-chart] are drawn by the deck's own script
            from the data next to them; edit the data, not the drawing.
   PDF      Print → Save as PDF gives one slide per page at 1920 × 1080.
   Notes    <aside class="notes" data-time="0:40">…</aside> inside a slide is the
            speaker script for it (data-time = how long that slide should take).
            N shows the notes under each slide (editable in Edit mode);
            S opens a speaker window with the script, the next slide and a timer.
   Link     deck.html#12 opens slide 12.
   ───────────────────────────────────────────────────────────────────── */
(() => {
  const root = document.documentElement, body = document.body;
  const slides = [...document.querySelectorAll('.slide')];
  slides.forEach((s, i) => { if (!s.id) s.id = 's' + (i + 1); s.tabIndex = -1; });
  let cur = Math.max(0, Math.min(slides.length - 1, (parseInt(location.hash.slice(1), 10) || 1) - 1));
  let dirty = false;

  function fit() {
    const present = body.classList.contains('present');
    const s = present
      ? Math.min(innerWidth / 1920, innerHeight / 1080)
      : Math.min(1, (document.documentElement.clientWidth - 48) / 1920);
    root.style.setProperty('--s', s.toFixed(4));
  }
  function show(i, scroll = true) {
    cur = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach((s, k) => s.classList.toggle('is-current', k === cur));
    if (count) count.textContent = `${cur + 1} / ${slides.length}`;
    history.replaceState(null, '', '#' + (cur + 1));
    if (spk && !spk.closed) { slideStart = Date.now(); paintSpeaker(); }
    if (scroll && !body.classList.contains('present')) slides[cur].scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function present(on = !body.classList.contains('present')) {
    body.classList.toggle('present', on);
    btnPresent.setAttribute('aria-pressed', on);
    if (on && document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    fit(); show(cur, !on);
  }
  function edit(on = !body.classList.contains('editing')) {
    body.classList.toggle('editing', on);
    btnEdit.setAttribute('aria-pressed', on);
    slides.forEach(s => s.contentEditable = on ? 'true' : 'inherit');
    document.querySelectorAll('[data-chart]').forEach(c => on ? c.setAttribute('contenteditable', 'false') : c.removeAttribute('contenteditable'));
    document.querySelectorAll('.notes-view .nv-b').forEach(b => on ? b.contentEditable = 'true' : b.removeAttribute('contenteditable'));
    if (on) toast('Edit mode — click any text and type. Ctrl/⌘ + S saves the file.');
  }
  function save() {
    const clone = root.cloneNode(true);
    clone.removeAttribute('style');
    clone.querySelectorAll('[data-runtime]').forEach(n => n.remove());
    clone.querySelectorAll('[contenteditable]').forEach(n => n.removeAttribute('contenteditable'));
    clone.querySelectorAll('.slide').forEach(n => { n.classList.remove('is-current'); n.removeAttribute('tabindex'); if (/^s\d+$/.test(n.id)) n.removeAttribute('id'); if (!n.className) n.removeAttribute('class'); });
    clone.querySelectorAll('[data-chart]').forEach(n => { n.innerHTML = ''; });
    const b = clone.querySelector('body'); b.classList.remove('editing', 'present');
    const html = '<!doctype html>\n' + clone.outerHTML + '\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = decodeURIComponent(location.pathname.split('/').pop() || 'deck.html');
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    dirty = false; toast('Saved a copy — replace the old file in this folder with it.');
  }
  let toastTimer;
  function toast(t) {
    let el = document.querySelector('.deck-toast');
    if (!el) { el = document.createElement('div'); el.className = 'deck-toast'; el.dataset.runtime = ''; body.appendChild(el); }
    el.textContent = t; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 3200);
  }

  /* speaker notes */
  const notesOf = s => s.querySelector(':scope > aside.notes');
  const hasNotes = slides.some(notesOf);
  const secs = t => { const [m, x] = String(t || '0:00').split(':').map(Number); return (m || 0) * 60 + (x || 0); };
  const mmss = n => `${n < 0 ? '−' : ''}${Math.floor(Math.abs(n) / 60)}:${String(Math.floor(Math.abs(n)) % 60).padStart(2, '0')}`;
  const titleOf = (s, i) => s.dataset.title || `Slide ${i + 1}`;
  function notesView(on = !body.classList.contains('show-notes')) {
    body.classList.toggle('show-notes', on);
    if (btnNotes) btnNotes.setAttribute('aria-pressed', on);
    document.querySelectorAll('.notes-view').forEach(v => v.remove());
    if (!on) return;
    slides.forEach((s, i) => {
      const n = notesOf(s); if (!n) return;
      const v = document.createElement('div'); v.className = 'notes-view'; v.dataset.runtime = '';
      v.innerHTML = `<p class="nv-h"><b>${i + 1} · ${titleOf(s, i)}</b><span>${n.dataset.time || ''}</span></p><div class="nv-b"></div>`;
      const b = v.querySelector('.nv-b'); b.innerHTML = n.innerHTML;
      if (body.classList.contains('editing')) b.contentEditable = 'true';
      b.addEventListener('input', () => { n.innerHTML = b.innerHTML; dirty = true; });
      s.after(v);
    });
  }
  let spk = null, spkStart = 0, slideStart = 0, spkTimer = null;
  function speaker() {
    if (spk && !spk.closed) { spk.focus(); return; }
    spk = open('', 'deck-speaker', 'width=980,height=720');
    if (!spk) { toast('Allow pop-ups for this file to open the speaker window.'); return; }
    spk.document.write(`<!doctype html><meta charset="utf-8"><title>Speaker · ${document.title}</title><style>
      body{margin:0;font:18px/1.55 Inter,system-ui,sans-serif;background:#141518;color:#ECECEE;display:grid;grid-template-rows:auto 1fr auto auto;height:100vh}
      header{display:flex;gap:28px;align-items:baseline;padding:18px 26px;border-bottom:1px solid #2A2C31}
      header b{font-size:22px} header span{color:#9A9CA3} .clock{margin-left:auto;font:700 34px/1 ui-monospace,Menlo,monospace;color:#ECECEE}
      .over{color:#FF7A6B!important} main{padding:22px 26px;overflow:auto;font-size:24px;line-height:1.6} main p{margin:0 0 14px} main b{color:#fff}
      main em{color:#C9B6FF;font-style:normal} footer{display:flex;gap:24px;padding:14px 26px;border-top:1px solid #2A2C31;color:#9A9CA3;font-size:16px}
      footer b{color:#ECECEE} button{font:inherit;background:#2A2C31;color:#ECECEE;border:0;border-radius:8px;padding:6px 12px;cursor:pointer}
      .bar{height:6px;background:#2A2C31} .bar i{display:block;height:100%;background:#8B6CFF;width:0}</style>
      <header><b id="t"></b><span id="tg"></span><span class="clock" id="c">0:00</span></header>
      <main id="n"></main><div class="bar"><i id="pb"></i></div>
      <footer><span>Next: <b id="nx"></b></span><span id="tt"></span><span style="margin-left:auto"><button id="rs">Restart timer</button> &nbsp;← → move</span></footer>`);
    spk.document.close();
    spk.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); show(cur + 1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); show(cur - 1); } });
    spk.document.getElementById('rs').onclick = () => { spkStart = slideStart = Date.now(); paintSpeaker(); };
    spkStart = slideStart = Date.now();
    clearInterval(spkTimer); spkTimer = setInterval(paintSpeaker, 500); paintSpeaker();
  }
  function paintSpeaker() {
    if (!spk || spk.closed) { clearInterval(spkTimer); return; }
    const d = spk.document, s = slides[cur], n = notesOf(s), sum = list => list.reduce((a, x) => a + secs(notesOf(x)?.dataset.time), 0);
    const total = sum(slides), target = secs(n?.dataset.time), upto = sum(slides.slice(0, cur + 1));
    const el = (Date.now() - spkStart) / 1000, onSlide = (Date.now() - slideStart) / 1000;
    d.getElementById('t').textContent = `${cur + 1} / ${slides.length} · ${titleOf(s, cur)}`;
    d.getElementById('tg').textContent = target ? `this slide ${mmss(onSlide)} of ${mmss(target)}` : '';
    const c = d.getElementById('c'); c.textContent = mmss(el); c.className = 'clock' + (total && el > upto ? ' over' : '');
    const nb = d.getElementById('n'); if (nb.dataset.k !== String(cur)) { nb.innerHTML = n ? n.innerHTML : '<p>(no notes)</p>'; nb.dataset.k = cur; }
    d.getElementById('nx').textContent = slides[cur + 1] ? titleOf(slides[cur + 1], cur + 1) : '— end —';
    d.getElementById('tt').textContent = total ? `plan: ${mmss(upto)} by the end of this slide · ${mmss(total)} total` : '';
    d.getElementById('pb').style.width = total ? Math.min(100, el / total * 100) + '%' : '0';
  }

  /* toolbar */
  const bar = document.createElement('div');
  bar.className = 'deck-bar'; bar.dataset.runtime = '';
  bar.innerHTML = '<button type="button" data-a="prev" title="Previous (←)">‹</button><span class="count"></span><button type="button" data-a="next" title="Next (→)">›</button>' +
    '<button type="button" data-a="present" title="Present (P)">Present</button><button type="button" data-a="edit" title="Edit text (E)">Edit</button>' +
    (hasNotes ? '<button type="button" data-a="notes" title="Speaker notes under each slide (N)">Notes</button><button type="button" data-a="speaker" title="Speaker window with timer (S)">Speaker</button>' : '') +
    '<button type="button" data-a="save" title="Download edited HTML (Ctrl/⌘ + S)">Save</button><button type="button" data-a="print" title="One slide per page">PDF</button>';
  body.appendChild(bar);
  const count = bar.querySelector('.count'), btnPresent = bar.querySelector('[data-a=present]'), btnEdit = bar.querySelector('[data-a=edit]'), btnNotes = bar.querySelector('[data-a=notes]');
  bar.addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.a; if (!a) return;
    if (a === 'prev') show(cur - 1); else if (a === 'next') show(cur + 1);
    else if (a === 'present') present(); else if (a === 'edit') edit(); else if (a === 'save') save(); else if (a === 'notes') notesView(); else if (a === 'speaker') speaker(); else if (a === 'print') { edit(false); present(false); setTimeout(() => print(), 50); }
  });

  /* keys */
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); return; }
    const typing = body.classList.contains('editing') && e.target.closest && e.target.closest('[contenteditable="true"]');
    if (typing) { if (e.key === 'Escape') edit(false); return; }
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && body.classList.contains('present'))) { e.preventDefault(); show(cur + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); show(cur - 1); }
    else if (e.key === 'Home') show(0); else if (e.key === 'End') show(slides.length - 1);
    else if (e.key.toLowerCase() === 'p' || e.key === 'F5') { e.preventDefault(); present(); }
    else if (e.key.toLowerCase() === 'f') present(true);
    else if (e.key === 'Escape' && body.classList.contains('present')) present(false);
    else if (e.key.toLowerCase() === 'e') edit();
    else if (hasNotes && e.key.toLowerCase() === 'n') notesView();
    else if (hasNotes && e.key.toLowerCase() === 's') speaker();
  });
  body.addEventListener('input', () => { dirty = true; });
  addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && body.classList.contains('present')) present(false); });
  addEventListener('resize', fit);

  /* in scroll view, the slide nearest the middle becomes current */
  const io = new IntersectionObserver(es => {
    if (body.classList.contains('present')) return;
    const v = es.filter(x => x.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (v) { const was = cur; cur = slides.indexOf(v.target); slides.forEach((s, k) => s.classList.toggle('is-current', k === cur)); count.textContent = `${cur + 1} / ${slides.length}`; if (was !== cur && spk && !spk.closed) { slideStart = Date.now(); paintSpeaker(); } }
  }, { threshold: [0.5, 0.75, 1] });
  slides.forEach(s => io.observe(s));

  fit(); show(cur, false);
  if (location.hash.length > 1) requestAnimationFrame(() => slides[cur].scrollIntoView({ block: 'center' }));
  window.Deck = { show, present, edit, save, notesView, speaker, slides };
})();
