(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const form = get('letter');
  const message = get('message'), kind = form.elements.kind, out = get('result');
  const direct = get('direct'), send = get('send');
  const route = new URL(direct.href);
  let busy = false, revision = 0;
  const dirty = () => {
    ++revision;
    out.textContent = '';
    message.removeAttribute('aria-invalid');
    get('counter').textContent = message.value.length.toLocaleString('en-US') + ' / 6,000';
  };
  function display() {
    const bug = kind.value === 'bug';
    document.title = bug ? 'Report a bug · MRA' : 'Share feedback · MRA';
    get('heading').textContent = bug ? 'What broke?' : 'Your idea.';
    get('help').textContent = bug
      ? 'Tell me what you clicked, what you expected and what happened instead. The app version helps too.'
      : 'What would you change about life with Miku, Rin and Agnes? A small detail is worth sending.';
    get('subject').textContent = bug ? 'What happened?' : 'Your message';
    message.placeholder = bug ? 'I was trying to…' : 'It would help if…';
    send.querySelector('span').textContent = bug ? 'Copy bug report' : 'Copy feedback';
    route.searchParams.set('kind', kind.value);
    direct.href = get('next').href = route.href;
    get('editor').disabled = false;
    dirty();
  }
  kind.value = new URLSearchParams(location.search).get('kind') === 'bug' ? 'bug' : 'feedback';
  display();
  form.onchange = event => {
    if (event.target.name !== 'kind') return;
    display();
    try { history.replaceState(null, '', '?kind=' + kind.value); } catch { /* Local preview */ }
  };
  message.oninput = dirty;
  window.addEventListener('pageshow', display);
  window.addEventListener('beforeunload', event => {
    if (busy || message.value.trim()) {
      event.preventDefault();
      event.returnValue = true;
    }
  });
  function reject(reason) {
    out.textContent = reason;
    message.setAttribute('aria-invalid', 'true');
    message.focus();
  }
  const privateData = /(?:sk-[a-z0-9_-]{12,}|AIza[\w-]{20,}|gh[pousr]_|github_pat_|Bearer\s+\S{8,}|(?:api[ _-]?key|password)\s*[:=]\s*\S{5,}|[a-z]:[\\/]Users[\\/]|\/(?:home|Users)\/[^/\s]+\/)/i;
  form.onsubmit = async event => {
    event.preventDefault();
    if (busy) return;
    const text = message.value.trim();
    if (text.length < 3 || text.length > 6000) return reject('Write between 3 and 6,000 characters.');
    if (privateData.test(text)) return reject('Remove credentials and personal paths first.');
    const ticket = ++revision;
    busy = true;
    send.disabled = true;
    try {
      await navigator.clipboard.writeText(text);
      if (ticket === revision) out.textContent = 'Copied. Nothing has been sent yet.';
    } catch {
      if (ticket === revision) {
        message.focus();
        message.select();
        out.textContent = 'Copy the selected text, then open the form.';
      }
    } finally {
      busy = false;
      send.disabled = false;
    }
  };
})();
