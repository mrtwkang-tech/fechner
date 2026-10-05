/* ─────────────────────────────────────────────────────────────────────
   Deck shell runtime — shared by every deck in this folder.

   Views    scroll (default) · present (P or F5, arrows / space to move, Esc to leave)
   Editing  E toggles edit mode: click any text on a slide and type.
            Ctrl/⌘ + S (or the Save button) downloads the edited HTML —
            put it back in this folder, over the old file.
   Charts   Elements with [data-chart] are drawn by the deck's own script
            from the data next to them; edit the data, not the drawing.
   PDF      Print → Save as PDF gives one slide per page at 1920 × 1080.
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

  /* toolbar */
  const bar = document.createElement('div');
  bar.className = 'deck-bar'; bar.dataset.runtime = '';
  bar.innerHTML = '<button type="button" data-a="prev" title="Previous (←)">‹</button><span class="count"></span><button type="button" data-a="next" title="Next (→)">›</button>' +
    '<button type="button" data-a="present" title="Present (P)">Present</button><button type="button" data-a="edit" title="Edit text (E)">Edit</button>' +
    '<button type="button" data-a="save" title="Download edited HTML (Ctrl/⌘ + S)">Save</button><button type="button" data-a="print" title="One slide per page">PDF</button>';
  body.appendChild(bar);
  const count = bar.querySelector('.count'), btnPresent = bar.querySelector('[data-a=present]'), btnEdit = bar.querySelector('[data-a=edit]');
  bar.addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.a; if (!a) return;
    if (a === 'prev') show(cur - 1); else if (a === 'next') show(cur + 1);
    else if (a === 'present') present(); else if (a === 'edit') edit(); else if (a === 'save') save(); else if (a === 'print') { edit(false); present(false); setTimeout(() => print(), 50); }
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
  });
  body.addEventListener('input', () => { dirty = true; });
  addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && body.classList.contains('present')) present(false); });
  addEventListener('resize', fit);

  /* in scroll view, the slide nearest the middle becomes current */
  const io = new IntersectionObserver(es => {
    if (body.classList.contains('present')) return;
    const v = es.filter(x => x.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (v) { cur = slides.indexOf(v.target); slides.forEach((s, k) => s.classList.toggle('is-current', k === cur)); count.textContent = `${cur + 1} / ${slides.length}`; }
  }, { threshold: [0.5, 0.75, 1] });
  slides.forEach(s => io.observe(s));

  fit(); show(cur, false);
  if (location.hash.length > 1) requestAnimationFrame(() => slides[cur].scrollIntoView({ block: 'center' }));
  window.Deck = { show, present, edit, save, slides };
})();
