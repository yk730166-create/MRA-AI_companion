(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  function read(key) { try { return localStorage.getItem(key); } catch { return null; } }
  function write(key, value) {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  }

  const questions = get('questions');
  const voice = get('voice');
  const message = get('record-error');
  function answer() {
    voice.pause();
    message.textContent = '';
    get('answer').textContent = questions.selectedOptions[0].dataset.line;
    voice.src = 'guide_media/agnes/voice/' + encodeURIComponent(questions.value) + '.ogg';
  }
  voice.addEventListener('error', () => {
    if (voice.error) message.textContent = 'This recording couldn’t play here. The written answer is above.';
  });
  questions.addEventListener('change', answer);
  answer();
  get('answers').hidden = false;

  const find = get('find');
  const fixes = all('#fixes details');
  const clean = value => value.toLowerCase().replace(/[’']/g, '').replace(/[-‑]/g, ' ');
  function filter() {
    const words = clean(find.value.trim()).split(/\s+/);
    for (const row of fixes) {
      const text = clean(row.textContent);
      row.hidden = !words.every(word => text.includes(word));
    }
    get('empty').hidden = fixes.some(row => !row.hidden);
  }
  get('filter').hidden = false;
  find.addEventListener('input', filter);
  function reveal() {
    const target = get(location.hash.slice(1));
    if (target?.matches('details')) target.open = true;
  }
  window.addEventListener('hashchange', reveal);
  reveal();
  window.addEventListener('pageshow', () => {
    filter();
    if (get('answer').textContent !== questions.selectedOptions[0].dataset.line) answer();
  });

  const stage = get('stage');
  const plate = stage.closest('figure');
  const print = get('print');
  const status = get('caption');
  const motion = get('motion'), power = get('power'), dance = get('dance');
  const sound = get('sound'), song = get('song'), info = get('songinfo');
  const select = get('local');
  const media = 'guide_media/company/';
  const sceneFile = (name, type) => {
    const revision = ['agnes', 'miku', 'rin', 'cheer'].includes(name) ? 'pace714' :
      name === 'relay' ? 'ink713' : 'platform3';
    return `${media}${name}.${type}?v=${revision}`;
  };
  // The archive has three visual-effect levels. Pausing the new player
  // should not overwrite an existing preference there.
  const effects = 'mra-guide-playback-v1', core = 'agnes-setup-core-online-v1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const actors = all('[data-cue]');
  const lines = {
    hello: 'Pick a character to start a scene.',
    idle: 'Pick a character to start a scene.',
    rest: 'Quiet on platform 3.',
    wake: 'Back from a nap.',
    miku: 'Hatsune Miku · Garage band',
    agnes: 'Agnes Tachyon · Mystery potion',
    rin: 'Kagamine Rin · Sparring partners',
    cheer: 'All three done · Stadium wave',
    relay: 'Dancing · Pass the solo'
  };
  let awake = read(core) !== 'offline';
  let autoplay = !reduced.matches && !navigator.connection?.saveData &&
    (read(effects) ?? read('agnes-setup-effects-v1')) !== 'off';
  let paused = !autoplay;
  let visible = !window.IntersectionObserver;
  let video = stage.querySelector('video');
  let outgoing = null;
  let cue = '', waiting = false, blocked = false, timeout, metadataTimeout;
  let url = '', track = null, ready = false, audible = false;
  const tip = info.textContent;
  const readyLine = 'Song ready. Press Dance to play up to 32 seconds on this device.';

  function label(button, icon, text) {
    button.querySelector('use').setAttribute('href', media + 'pen.svg#' + icon);
    button.querySelector('span').textContent = text;
  }
  function controls() {
    const playing = !paused && !!cue;
    label(motion, playing ? 'pause' : 'play', playing ? 'Pause' : 'Play');
    motion.title = (playing ? 'Pause' : 'Play') + ' preview';
    label(power, awake ? 'moon' : 'sun', awake ? 'Rest' : 'Wake up');
    label(dance, cue === 'relay' ? 'stop' : 'music', cue === 'relay' ? 'Stop' : 'Dance');
    label(sound, audible ? 'speaker' : 'quiet', audible ? 'Sound on' : 'Sound off');
    sound.setAttribute('aria-pressed', String(audible));
    sound.hidden = !ready;
    get('clear').hidden = !track;
    get('how').hidden = cue !== 'relay' && get('music').hidden;
    for (const button of actors) button.toggleAttribute('data-live', button.dataset.cue === cue);
    plate.dataset.state = cue || (awake ? 'still' : 'asleep');
    plate.toggleAttribute('data-paused', paused);
  }
  function caption(line) {
    if (status.textContent !== line) status.textContent = line;
  }
  function poster(name) {
    print.src = sceneFile(name, 'webp');
    print.alt = name === 'rest' ? 'All three companions are resting by the bay at dusk.' :
      'Miku on the left, Agnes in the middle and Rin on the right.';
    print.hidden = false;
  }
  function mayPlay() {
    return !!cue && !paused && visible && !document.hidden;
  }
  function stopPlayback() {
    video.pause();
    outgoing?.pause();
    track?.pause();
  }
  function retire(node) {
    node.pause();
    node.remove();
    node.removeAttribute('src');
    node.load();
  }
  function clearOutgoing() {
    if (outgoing) retire(outgoing);
    outgoing = null;
  }
  function detach(bridge = false) {
    clearTimeout(timeout);
    track?.pause();
    if (!bridge) clearOutgoing();
    waiting = blocked = false;
    // An old load, error, or play() promise can finish after a second tap.
    // Retiring the node also invalidates all its pending event handlers.
    const previous = video;
    video = document.createElement('video');
    video.muted = video.defaultMuted = video.playsInline = true;
    video.hidden = true;
    video.disablePictureInPicture = true;
    video.preload = 'none';
    video.setAttribute('aria-hidden', 'true');
    previous.before(video);
    // Keep the last visible take on stage until its successor has a frame.
    // Rapid taps retire unfinished loads, never the visible take.
    if (bridge && !previous.hidden) {
      clearOutgoing();
      outgoing = previous;
      if (cue === 'relay' || !mayPlay()) previous.pause();
    } else {
      retire(previous);
    }
    if (track && cue === 'relay' && ready) {
      track.currentTime = 0;
      info.textContent = readyLine;
    }
    cue = '';
  }
  function still(line) {
    detach();
    poster(awake ? 'hello' : 'rest');
    caption(line || (awake ? lines.hello : lines.rest));
    paused = true;
    controls();
  }
  function settle() {
    if (awake && autoplay) show('idle');
    else still();
  }
  function unavailable(error) {
    if (error?.name === 'NotAllowedError') {
      paused = blocked = true;
      stopPlayback();
      caption('Press Play to start the preview.');
      controls();
    } else {
      still('Preview unavailable. Press Play to retry.');
    }
  }
  function sync() {
    if (!mayPlay()) { stopPlayback(); return; }
    const target = video;
    if (target.paused && !target.ended) {
      target.play().catch(err => {
        if (video === target && mayPlay() && err.name !== 'AbortError') unavailable(err);
      });
    }
  }

  function playSong() {
    const audio = track;
    const scene = video;
    if (!mayPlay() || cue !== 'relay' || !ready || !audio || video.paused || waiting) return;
    audio.muted = !audible;
    if (Math.abs(audio.currentTime - video.currentTime) > .2) {
      audio.currentTime = Math.min(audio.duration, video.currentTime);
    }
    if (audio.paused) audio.play().catch(err => {
      if (audio === track && video === scene && cue === 'relay' && err.name !== 'AbortError') {
        audible = false;
        setMusicOpen(true);
        info.textContent = 'Your browser paused the song. Choose Sound on to try again.';
        controls();
      }
    });
  }
  function show(name) {
    if (!Object.prototype.hasOwnProperty.call(lines, name)) return;
    detach(!reduced.matches && !document.hidden && visible);
    cue = name;
    paused = false;
    waiting = true;
    if (name === 'relay') {
      voice.pause();
      if (ready) info.textContent = 'Previewing on this device.';
    }
    if (!outgoing) poster(name === 'wake' ? 'rest' : name === 'hello' ? 'hello' : 'idle');
    controls();
    const node = video;
    node.loop = name === 'idle';
    node.preload = 'auto';
    caption(name === 'hello' || name === 'idle' ? lines[name] : 'Loading ' + lines[name].replace(/\.$/, '') + '…');
    const readyFrame = () => {
      if (node !== video || !waiting) return;
      clearTimeout(timeout);
      waiting = false;
      clearOutgoing();
      print.hidden = true;
      node.hidden = false;
      if (!blocked) caption(lines[name]);
    };
    node.addEventListener('loadeddata', readyFrame);
    node.addEventListener('playing', () => {
      if (node !== video) return;
      readyFrame();
      if (!mayPlay()) { stopPlayback(); return; }
      blocked = false;
      caption(lines[name]);
      playSong();
    });
    node.addEventListener('waiting', () => { if (node === video) track?.pause(); });
    // A native player can pause in response to audio focus or power saving.
    // Never leave the selected file running behind a frozen dance.
    node.addEventListener('pause', () => {
      if (node !== video || !node.paused) return;
      track?.pause();
      if (!node.ended && !paused && visible && !document.hidden && !blocked) {
        paused = true;
        controls();
      }
    });
    node.addEventListener('ended', () => {
      if (node === video && !node.loop) settle();
    });
    node.addEventListener('error', () => { if (node === video) unavailable(); });
    timeout = setTimeout(() => { if (node === video && waiting) unavailable(); }, 15000);
    node.src = sceneFile(name, 'mp4');
    sync();
  }
  function setAwake(value) {
    awake = value;
    write(core, value ? 'online' : 'offline');
  }
  power.onclick = () => {
    const wasAsleep = !awake && !cue;
    setAwake(!awake);
    if (!autoplay || (paused && !wasAsleep)) still();
    else show(awake ? (wasAsleep ? 'wake' : 'hello') : 'rest');
  };
  motion.onclick = () => {
    if (!cue) {
      if (!awake) setAwake(true);
      autoplay = true;
      write(effects, 'on');
      show('hello');
      return;
    }
    paused = !paused;
    autoplay = !paused;
    write(effects, paused ? 'off' : 'on');
    controls();
    sync();
  };
  function react(button) {
    if (cue === 'relay') {
      caption('Press Stop before choosing a scene.');
      return;
    }
    setAwake(true);
    if (cue === button.dataset.cue && !video.ended) {
      paused = false;
      controls();
      sync();
      return;
    }
    show(button.dataset.cue);
  }
  for (const button of actors) button.onclick = () => react(button);
  for (const link of all('[data-replay]')) {
    link.onclick = () => {
      const button = actors.find(b => b.dataset.cue === link.dataset.replay);
      stage.scrollIntoView({block: 'center'});
      button.focus({preventScroll: true});
      if (cue === 'relay') detach();
      react(button);
    };
  }
  dance.onclick = () => {
    if (cue === 'relay') { settle(); return; }
    setAwake(true);
    show('relay');
  };

  function setMusicOpen(open) {
    song.setAttribute('aria-expanded', String(open));
    get('music').hidden = !open;
    controls();
  }
  song.onclick = () => setMusicOpen(get('music').hidden);
  get('music').addEventListener('keydown', e => {
    if (e.key === 'Escape') { setMusicOpen(false); song.focus(); }
  });
  function forgetSong(text = tip) {
    clearTimeout(metadataTimeout);
    const old = track;
    track = null;
    ready = audible = false;
    if (old) {
      old.pause();
      old.removeAttribute('src');
      old.load();
      URL.revokeObjectURL(url);
    }
    url = '';
    select.value = '';
    info.textContent = text;
    controls();
  }
  get('clear').onclick = () => {
    if (cue === 'relay') settle();
    forgetSong();
    get('browse').focus();
  };
  get('browse').onclick = () => select.click();
  select.onchange = () => {
    const file = select.files?.[0];
    if (!file) return;
    // Browsing without choosing a valid replacement mustn't cancel a
    // working preview or discard the still-selected file.
    if (!file.size || file.size > 256 * 1024 * 1024 ||
        !(/\.(mp3|wav|m4a|flac|ogg|opus|aac|webm|aif|aiff|weba|oga|wma)$/i.test(file.name)) ||
        (file.type && !file.type.startsWith('audio/') && !['application/octet-stream', 'application/ogg', 'video/mp4', 'video/webm'].includes(file.type))) {
      select.value = '';
      info.textContent = 'Choose an audio file such as MP3 or WAV, up to 256 MB.' +
        (ready ? ' Your previous song is still selected.' : '');
      return;
    }
    if (cue === 'relay') settle();
    forgetSong('Checking audio on this device…');
    const audio = track = new Audio();
    url = URL.createObjectURL(file);
    audio.preload = 'metadata';
    audio.volume = .3;
    const invalid = () => {
      if (track !== audio) return;
      if (cue === 'relay') settle();
      forgetSong('Can’t play this file here. Try an MP3 or WAV.');
      setMusicOpen(true);
    };
    metadataTimeout = setTimeout(invalid, 12000);
    audio.onloadedmetadata = () => {
      if (track !== audio) return;
      clearTimeout(metadataTimeout);
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) { invalid(); return; }
      ready = audible = true;
      playSong();
      info.textContent = cue === 'relay' ? 'Previewing on this device.' :
        readyLine;
      controls();
    };
    audio.onerror = invalid;
    audio.onended = () => {
      if (track === audio && audio.ended && cue === 'relay') settle();
    };
    audio.src = url;
    controls();
  };
  sound.onclick = () => {
    if (!ready) return;
    audible = !audible;
    track.muted = !audible;
    if (audible) playSong();
    controls();
  };

  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    });
    observer.observe(stage);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) voice.pause();
    sync();
  });
  window.addEventListener('pagehide', () => {
    // Back/forward cache restores the same DOM. Never silently restart a
    // relay after the associated file has been forgotten.
    if (cue === 'relay') still();
    else stopPlayback();
    voice.pause();
    forgetSong();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      const active = read(core);
      if (active && awake !== (active !== 'offline')) {
        awake = active !== 'offline';
        still();
      }
      const previous = read(key);
      if (previous) {
        checks.forEach((box, i) => { box.checked = previous[i] === '1'; });
        mark(false);
      }
    }
    sync();
  });
  const limitMotion = () => {
    if (reduced.matches) {
      autoplay = false;
      still();
    }
  };
  if (reduced.addEventListener) reduced.addEventListener('change', limitMotion);
  else reduced.addListener(limitMotion);
  voice.onplay = () => { if (cue === 'relay') settle(); };

  const checks = all('.steps input');
  const key = 'agnes-guide-steps-7';
  const saved = read(key) || '';
  function mark(user) {
    const n = checks.filter(box => box.checked).length;
    get('meter').value = n;
    let summary = n === checks.length ? 'All three done. See you on the desktop!' : n + ' of 3 complete';
    if (user) {
      if (!write(key, checks.map(box => Number(box.checked)).join(''))) summary += ' Not saved in private storage.';
      if (n === checks.length && cue === 'idle' && mayPlay()) show('cheer');
    }
    get('count').textContent = summary;
  }
  checks.forEach((box, i) => {
    box.checked = saved[i] === '1';
    box.onchange = () => mark(true);
  });
  mark(false);
  get('checklist').hidden = false;
  for (const el of all('.actors, .transport, .cues')) el.hidden = false;
  if (awake && autoplay) show('hello');
  else still();
})();
