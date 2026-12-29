// In-memory product demo. Only the elapsed time is measured.
(() => {
  const $ = selector => document.querySelector('#watch ' + selector);
  const choices = document.querySelectorAll('#watch [data-scene]');
  const history = [
    {day:'wToday', stamp:'08:46', length:73, clip:0},
    {day:'wYesterday', stamp:'15:10', length:1246, clip:1},
    {day:'wDec26', stamp:'11:02', length:18, clip:2},
    {day:'wDec24', stamp:'18:20', length:94, clip:0}
  ];
  let scene = 'record', session, tick, saved, timer;
  const pad = n => String(n).padStart(2, '0');
  function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    return (hours ? hours + ':' : '') + pad(Math.floor(seconds / 60) % 60) + ':' + pad(Math.floor(seconds) % 60);
  }
  function elapsed() {
    return Math.floor((session.elapsed + (session.paused ? 0 : performance.now() - session.start)) / 1000);
  }

  const audio = $('#w-audio');
  const seek = $('#w-seek');
  const toggle = $('#w-toggle');
  const log = $('.w-history ol');
  let player = null;

  // The demo repeats the three existing excerpts over each recording's timeline.
  // Decoded lengths in seconds map timeline seeks to the correct file and offset.
  const clipLengths = {
    ko: [3.425, 5.729, 5.729],
    en: [2.337, 4.897, 5.089],
    ja: [4.193, 7.073, 7.073]
  };
  const clipCache = new Map();
  function clipPath(clip) {
    return './voices/watch-' + document.documentElement.lang + '-' + clip + '.mp3';
  }

  // Cache the three short samples when the list opens. Object URLs also
  // support accurate seeking on static servers without HTTP byte ranges.
  function cacheSamples() {
    if (location.protocol === 'file:') return;
    for (const clip of [0,1,2]) {
      const path = clipPath(clip);
      if (clipCache.has(path)) continue;
      const ready = fetch(path).then(response => {
        if (!response.ok) throw new Error(response.status);
        return response.blob();
      }).then(blob => URL.createObjectURL(blob)).catch(() => {
        clipCache.delete(path);
        return path;
      });
      clipCache.set(path,ready);
    }
  }
  function excerptAt(record, position) {
    const lengths = clipLengths[document.documentElement.lang];
    const cycle = lengths.reduce((sum, length) => sum + length, 0);
    let offset = position % cycle;
    let clip = record.clip;
    while (offset >= lengths[clip]) {
      offset -= lengths[clip];
      clip = (clip + 1) % lengths.length;
    }
    return { clip, offset };
  }

  function progress(seconds) {
    player.position = seconds;
    seek.value = Math.floor(seconds);
    seek.style.setProperty('--progress', (100 * seconds / player.record.length) + '%');
    const time = formatTime(seconds);
    $('#w-current').textContent = time;
    seek.setAttribute('aria-valuetext', time + ' / ' + formatTime(player.record.length));
  }

  function controls() {
    const {loading, failed, running, record, position} = player;
    const ended = position >= record.length;
    const busy = loading && !player.ready;
    const action = failed ? 'wRetry' : busy ? 'wLoading' : ended ? 'wReplay' :
      running ? 'wPauseClip' : position ? 'wResumeClip' : 'wPlayClip';
    const hint = failed ? 'wClipError' : busy ? 'wLoading' : ended ? 'wClipEnded' :
      running ? 'wClipPlaying' : 'wClipPaused';
    toggle.disabled = busy;
    $('#w-rewind').disabled = $('#w-forward').disabled = seek.disabled = busy || failed;
    toggle.setAttribute('aria-label',translate(action));
    toggle.querySelector('use').setAttribute('href', running && !busy ? '#w-pause-icon' : '#play');
    if (player.hint !== hint) $('#w-hint').textContent = translate(hint);
    player.hint = hint;
  }

  function fail() {
    if (!player) return;
    player.loading = player.running = false;
    player.failed = true;
    audio.pause();
    controls();
  }

  function startAudio() {
    const current = player;
    audio.play().catch(error => {
      if (player === current && error.name !== 'AbortError') fail();
    });
  }

  function pauseAudio() {
    if (!player || !player.running) return;
    player.running = false;
    audio.pause();
    controls();
  }

  async function jump(seconds, running = player.running) {
    const {record} = player;
    const current = player;
    const request = ++player.request;
    const target = Math.min(record.length, Math.max(0, seconds));
    progress(target);
    if (target === record.length) {
      player.running = false;
      player.loading = false;
      player.clip = null;
      audio.pause();
      controls();
      return;
    }
    const {clip, offset} = excerptAt(record, target);
    player.running = running;
    player.base = target - offset;
    player.offset = offset;
    if (clip !== player.clip || player.failed || player.loading) {
      player.failed = false;
      player.clip = clip;
      player.loading = true;
      audio.pause();
      controls();
      const path = clipPath(clip);
      const url = clipCache.has(path) ? await clipCache.get(path) : path;
      if (player !== current || request !== current.request) return;
      audio.src = url;
    } else {
      audio.currentTime = offset;
    }
    if (player.running) startAudio();
    else audio.pause();
    controls();
  }

  audio.onloadedmetadata = () => {
    if (!player || !player.loading) return;
    if (player.offset) audio.currentTime = player.offset;
    player.loading = false;
    player.ready = true;
    controls();
  };
  audio.ontimeupdate = () => {
    if (!player || !player.running || player.loading || audio.seeking) return;
    const time = player.base + audio.currentTime;
    if (time >= player.record.length) jump(player.record.length);
    else progress(time);
  };
  audio.onended = () => {
    if (!player || !player.running || player.loading || !audio.ended) return;
    const lengths = clipLengths[document.documentElement.lang];
    // Round up past the boundary so floating-point subtraction can't reopen the previous clip.
    jump(player.base + lengths[player.clip] + 0.0001);
  };
  audio.onpause = () => {
    if (audio.paused && !audio.ended && player && !player.loading) pauseAudio();
  };
  audio.onerror = fail;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseAudio();
  });
  window.addEventListener('pagehide', pauseAudio);

  seek.oninput = () => jump(seek.valueAsNumber);
  $('#w-rewind').onclick = () => jump(player.position - 15);
  $('#w-forward').onclick = () => jump(player.position + 15);
  toggle.onclick = () => {
    if (player.running) pauseAudio();
    else jump(player.position >= player.record.length ? 0 : player.position, true);
  };

  function openPlayer(button, record) {
    if (player) return;
    player = {record, button, top:log.scrollTop, request:0};
    log.querySelector('.selected')?.classList.remove('selected');
    button.classList.add('selected');
    $('.w-history').hidden = true;
    $('.w-player').hidden = false;
    $('#w-date small').textContent = translate(record.day);
    $('#w-date strong').textContent = record.stamp;
    $('#w-duration').textContent = formatTime(record.length);
    seek.max = record.length;
    $('#w-return').focus({preventScroll:true});
    jump(0, true);
  }

  function closePlayer(restore = false) {
    if (!player) return;
    const {button, top} = player;
    player = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    $('.w-player').hidden = true;
    if (restore) {
      $('.w-history').hidden = false;
      log.scrollTop = top;
      button.focus({preventScroll:true});
      $('#w-hint').textContent = translate('wListHint');
    }
  }
  $('#w-return').onclick = () => closePlayer(true);
  $('.w-glass').addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (player) closePlayer(true);
    else if (scene === 'list') select('record','#w-start');
  });

  function populate(phone) {
    if (!phone) cacheSamples();
    const list = $(phone ? '.w-pane ol' : '.w-history ol');
    const rows = phone ? history.slice(0,3) : history;
    list.replaceChildren(...rows.map(record => {
      const row = document.createElement('li');
      const label = document.createElement('span');
      const day = document.createElement('small');
      day.textContent = translate(record.day);
      label.append(day, (phone ? 'Watch · ' : '') + record.stamp);
      const time = document.createElement('time');
      time.textContent = formatTime(record.length);
      if (phone) {
        row.append(label, time);
      } else {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'w-track';
        button.innerHTML = '<svg aria-hidden="true"><use href="#play"/></svg>';
        button.setAttribute('aria-label',[translate('wPlayClip'),day.textContent,record.stamp,time.textContent].join(' · '));
        button.append(label, time);
        button.onclick = () => openPlayer(button, record);
        row.append(button);
      }
      return row;
    }));
    list.scrollTop = 0;
  }

  function render() {
    closePlayer();
    const phone = scene === 'transfer';
    const list = scene === 'list';
    $('.w-device').hidden = phone;
    $('.w-phone').hidden = !phone;
    $('.w-history').hidden = !list;
    $('.w-top b').style.visibility = list ? 'hidden' : '';
    $('.w-home').hidden = list || !!session;
    $('.w-live').hidden = !session;
    for (const button of choices) {
      button.setAttribute('aria-pressed',button.dataset.scene === scene);
      button.disabled = !!session;
    }
    let hint = phone ? 'wPhoneHint' : list ? 'wListHint' : 'wHint';
    if (session) {
      $('#w-status').textContent = translate(session.paused ? 'wPaused' : 'wActive');
      $('#w-pause').setAttribute('aria-label',translate(session.paused ? 'wResume' : 'wPause'));
      $('#w-pause use').setAttribute('href',session.paused ? '#play' : '#w-pause-icon');
      hint = 'wLiveHint';
    } else {
      $('#w-label').textContent = translate(saved ? 'wSaved' : 'wReady');
      if (saved && scene === 'record') hint = 'wSent';
      if (phone || list) populate(phone);
    }
    $('#w-hint').textContent = translate(hint);
  }

  function select(next, focus) {
    scene = next;
    render();
    if (focus) $(focus).focus({preventScroll:true});
  }
  for (const button of choices) {
    button.onclick = () => {
      if (player && button.dataset.scene === 'list') closePlayer(true);
      else select(button.dataset.scene);
      if (matchMedia('(max-width:760px)').matches) $('#w-stage').scrollIntoView({block:'nearest'});
    };
  }
  $('#w-start').onclick = () => {
    clearTimeout(timer);
    saved = false;
    // Keep the sample time consistent with the watch face and seeded history.
    session = {stamp:"09:41",elapsed:0,start:performance.now(),paused:false};
    $('#w-time').textContent = '00:00';
    tick = setInterval(() => { $('#w-time').textContent = formatTime(elapsed()); }, 200);
    select('record','#w-pause');
  };
  $('#w-pause').onclick = () => {
    if (session.paused) session.start = performance.now();
    else session.elapsed += performance.now() - session.start;
    session.paused = !session.paused;
    render();
  };
  $('#w-stop').onclick = () => {
    clearInterval(tick);
    history.unshift({day:'wToday',stamp:session.stamp,length:Math.max(1,elapsed()),clip:(history[0].clip + 2) % 3});
    session = null;
    saved = true;
    select('record','#w-log');
    timer = setTimeout(() => {
      saved = false;
      if (scene === 'record') render();
    },6500);
  };
  $('#w-log').onclick = () => select('list','#w-back');
  $('#w-back').onclick = () => select('record','#w-start');
  document.addEventListener('localechange',render);
  render();

  const ribbon = $('.w-ribbon g');
  for (let i = 0; i < 68; i++) {
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    const t = i / 67;
    path.setAttribute('d',`M0 ${238+65*t} C175 ${260-65*t} 205 ${80+380*t} 375 ${255-88*t} S635 ${48+490*t} 748 ${222-20*t} S885 ${228-210*t} 960 ${214-78*t}`);
    path.setAttribute('opacity',.12 + .5 * Math.pow(Math.cos(t * Math.PI), 8));
    ribbon.append(path);
  }
})();
