// In-memory product demo. Only the elapsed time is measured.
(() => {
  const $ = selector => document.querySelector('#watch ' + selector);
  const choices = document.querySelectorAll('#watch [data-scene]');
  const history = [
    {day:'wToday', stamp:'08:46', length:'01:13', clip:0},
    {day:'wYesterday', stamp:'15:10', length:'20:46', clip:1},
    {day:'wYesterday', stamp:'10:25', length:'04:38', clip:2}
  ];
  let scene = 'record', session, tick, saved, timer;
  const pad = n => String(n).padStart(2,'0');
  function elapsed() {
    const ms = session.elapsed + (session.paused ? 0 : performance.now() - session.start);
    const seconds = Math.floor(ms / 1000);
    return pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
  }

  // Each row plays a short localized excerpt. No microphone or user audio is used.
  const audio = $('#w-audio');
  let selected;
  function setAction(button, key) {
    const icon = key === 'wPauseClip' ? '#w-pause-icon' : '#play';
    button.querySelector('use').setAttribute('href', icon);
    button.setAttribute('aria-label', translate(key) + ' · ' + button.dataset.recording);
  }

  function stopClip(hint = 'wListHint') {
    if (!selected) return;
    audio.pause();
    selected.classList.remove('selected');
    selected.style.removeProperty('--played');
    setAction(selected, 'wPlayClip');
    selected = null;
    $('#w-hint').textContent = translate(hint);
  }

  function toggleClip(button, clip) {
    if (selected !== button) {
      stopClip();
      selected = button;
      button.classList.add('selected');
      audio.src = './voices/watch-' + document.documentElement.lang + '-' + clip + '.mp3';
    } else if (!audio.paused) {
      audio.pause();
      return;
    }
    setAction(button, 'wPauseClip');
    $('#w-hint').textContent = translate('wClipPlaying');
    audio.play().catch(error => {
      if (error.name !== 'AbortError' && selected === button) stopClip('wClipError');
    });
  }

  audio.ontimeupdate = () => {
    if (selected && audio.duration) {
      selected.style.setProperty('--played', (100 * audio.currentTime / audio.duration) + '%');
    }
  };
  audio.onpause = () => {
    if (!selected || !audio.paused || audio.ended) return;
    setAction(selected, 'wResumeClip');
    $('#w-hint').textContent = translate('wClipPaused');
  };
  audio.onended = () => stopClip();
  audio.onerror = () => stopClip('wClipError');
  window.addEventListener('pagehide', () => stopClip());

  function populate(phone) {
    const list = $(phone ? '.w-pane ol' : '.w-history ol');
    const rows = phone ? history.slice(0,3) : history;
    list.replaceChildren(...rows.map(record => {
      const row = document.createElement('li');
      const label = document.createElement('span');
      const day = document.createElement('small');
      day.textContent = translate(record.day);
      label.append(day, (phone ? 'Watch · ' : '') + record.stamp);
      const time = document.createElement('time');
      time.textContent = record.length;
      if (phone) {
        row.append(label, time);
      } else {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'w-track';
        button.innerHTML = '<svg aria-hidden="true"><use href="#play"/></svg>';
        button.dataset.recording = [day.textContent,record.stamp,record.length].join(' · ');
        button.append(label, time);
        setAction(button, 'wPlayClip');
        button.onclick = () => toggleClip(button, record.clip);
        row.append(button);
      }
      return row;
    }));
    list.scrollTop = 0;
  }

  function render() {
    stopClip();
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
      select(button.dataset.scene);
      if (matchMedia('(max-width:760px)').matches) $('#w-stage').scrollIntoView({block:'nearest'});
    };
  }
  $('#w-start').onclick = () => {
    clearTimeout(timer);
    saved = false;
    // Keep the sample time consistent with the watch face and seeded history.
    session = {stamp:"09:41",elapsed:0,start:performance.now(),paused:false};
    $('#w-time').textContent = '00:00';
    tick = setInterval(() => { $('#w-time').textContent = elapsed(); }, 200);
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
    history.unshift({day:'wToday',stamp:session.stamp,length:elapsed(),clip:(history[0].clip + 2) % 3});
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
