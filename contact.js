(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const form = get('letter');
  const message = get('message'), kind = form.elements.kind, out = get('result');
  const send = get('send'), copy = get('copy'), editor = get('editor');
  const label = () => kind.value === 'bug' ? 'Send bug report' : 'Send feedback';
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
    if (!busy) {
      send.querySelector('span').textContent = label();
      editor.disabled = false;
      dirty();
    }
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
  copy.onclick = async () => {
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
        out.textContent = 'Copy the selected text to keep a backup.';
      }
    } finally {
      busy = false;
      send.disabled = false;
    }
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (busy) return;
    const text = message.value.trim();
    if (text.length < 3 || text.length > 6000) return reject('Write between 3 and 6,000 characters.');
    if (privateData.test(text)) return reject('Remove credentials and personal paths first.');
    const body = new URLSearchParams({
      kind: kind.value, message: text, surface: 'guide', version: form.dataset.version,
    });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    busy = editor.disabled = true;
    send.querySelector('span').textContent = 'Sending…';
    out.textContent = 'Waiting for confirmation…';
    try {
      const response = await fetch(form.dataset.endpoint, {
        method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
        body, signal: controller.signal,
      });
      if (!response.ok) throw new Error();
      const receipt = await response.json();
      if (receipt?.ok === true && typeof receipt.id === 'string' &&
          /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(receipt.id)) {
        message.value = '';
        dirty();
        out.textContent = 'Received. Your reference is ' + receipt.id + '.';
      } else if (receipt?.error === 'limited') {
        out.textContent = 'The inbox is busy. Your message is still here. Please try again later.';
      } else if (receipt?.error === 'duplicate') {
        out.textContent = 'This message already arrived in the last 30 minutes. No need to resend.';
      } else {
        throw new Error();
      }
    } catch {
      out.textContent = 'Delivery not confirmed. Your message is still here. Copy it or try again later.';
    } finally {
      clearTimeout(timer);
      busy = editor.disabled = false;
      send.querySelector('span').textContent = label();
      send.focus({ preventScroll: true });
    }
  };
})();
