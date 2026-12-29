// Four aligned, 20-second renders of the same sample. Only playback changes.
(() => {
  const scene = document.querySelector('.noise-scene');
  const levels = [...scene.querySelectorAll('[data-level]')];
  const toggle = scene.querySelector('#noise-toggle');
  const seek = scene.querySelector('#noise-seek');
  const times = scene.querySelectorAll('time');
  const hint = scene.querySelector('#noise-hint');
  const wave = scene.querySelector('.noise-wave');
  const duration = Number(seek.max);
  const tracks = new Map();
  const sources = new Map();
  const path = name => './voices/noise-' + document.documentElement.lang + '-' + name + '.mp3';

  // A local object URL lets the player seek even on servers without byte ranges.
  function prepare() {
    if (location.protocol === 'file:') return;
    for (const button of levels) {
      const url = path(button.dataset.level);
      if (sources.has(url)) continue;
      sources.set(url,url);
      fetch(url).then(response => {
        if (!response.ok) throw new Error(response.status);
        return response.blob();
      }).then(blob => sources.set(url,URL.createObjectURL(blob))).catch(() => sources.delete(url));
    }
  }
  let level = 'original', current, position = 0;
  // RMS levels from the unfiltered recordings, sampled every 125 ms.
  const samples = {"ko":[11,79,57,52,32,71,53,56,23,10,58,86,82,66,51,63,52,86,98,81,68,70,71,71,95,89,88,79,78,55,57,59,70,53,76,60,60,13,10,10,10,65,56,83,27,45,29,70,78,54,87,80,69,58,76,55,68,75,71,70,77,81,72,53,71,78,67,64,67,37,34,82,73,84,72,73,83,74,80,46,67,56,64,86,82,80,33,69,68,50,77,61,59,56,51,47,32,10,9,10,10,10,10,10,33,71,69,77,58,71,75,77,77,66,49,59,72,66,68,66,35,68,63,14,39,82,53,24,45,82,72,82,74,81,58,55,64,66,76,46,73,67,68,66,71,63,41,68,57,40,14,33,16,10,73,26,11,10,10,10],
    "en":[10,74,53,49,30,67,50,52,22,9,55,80,51,19,10,10,42,90,98,74,82,65,87,74,93,90,56,80,36,11,68,68,63,43,21,9,47,12,9,10,9,61,53,78,25,43,28,65,73,51,36,71,57,81,57,66,79,61,79,72,81,82,62,70,76,75,59,53,44,32,66,55,67,60,65,82,92,53,72,73,76,61,73,59,86,84,76,57,16,9,26,39,46,53,48,44,30,10,9,10,9,10,10,9,31,36,63,75,79,28,59,87,79,72,62,27,31,24,19,70,57,33,42,80,58,20,11,23,84,63,78,73,77,58,69,75,78,81,81,78,72,38,73,56,18,10,9,22,16,33,13,31,15,10,69,25,11,10,10,10],
    "ja":[10,76,55,51,31,80,66,63,74,45,85,96,59,46,15,73,56,78,77,82,60,63,70,79,81,81,76,76,58,67,31,67,67,67,35,59,52,12,10,10,10,63,75,98,80,67,72,79,88,68,13,54,85,38,74,57,79,65,69,60,69,76,61,59,26,63,17,50,68,74,76,71,68,57,72,50,71,68,60,26,65,71,62,81,69,55,50,54,71,67,71,65,48,62,59,45,31,10,9,10,10,20,48,15,81,61,62,69,61,23,63,48,50,70,55,52,71,36,68,67,60,41,81,47,75,69,56,60,20,13,59,35,16,47,24,54,79,52,69,65,52,33,67,56,64,71,59,53,66,42,60,74,66,63,71,48,13,10,10,10]};
  const stamp = value => '0:' + String(Math.floor(value)).padStart(2,'0');

  function showTime(seconds) {
    position = Math.min(duration,Math.max(0,seconds));
    seek.value = position;
    seek.setAttribute('aria-valuetext',stamp(position) + ' / ' + stamp(duration));
    wave.style.setProperty('--played',100 * position / duration + '%');
    times[0].textContent = stamp(position);
    times[1].textContent = '−' + stamp(Math.ceil(duration - position));
  }

  function controls() {
    const playing = current && !current.paused;
    toggle.querySelector('use').setAttribute('href',playing ? '#w-pause-icon' : '#play');
    toggle.setAttribute('aria-label',translate(playing ? 'wPauseClip' : position >= duration ? 'wReplay' : 'noisePlay'));
    hint.textContent = translate(current?.error ? 'noiseError' : 'noiseHint');
  }

  function play() {
    if (!tracks.has(level)) {
      const clip = new Audio();
      const url = path(level);
      clip.src = sources.get(url) || url;
      clip.onloadedmetadata = () => {
        if (clip === current) clip.currentTime = position;
      };
      clip.ontimeupdate = () => {
        if (clip === current && !clip.seeking && clip.readyState) showTime(clip.currentTime);
      };
      clip.onended = () => {
        if (clip === current) { showTime(duration); controls(); }
      };
      clip.onpause = clip.onplay = clip.onerror = () => {
        if (clip === current) controls();
      };
      tracks.set(level,clip);
    }
    current = tracks.get(level);
    if (current.error) current.load();
    if (position >= duration) showTime(0);
    if (current.readyState) current.currentTime = position;
    const clip = current;
    clip.play().catch(error => {
      if (current !== clip || error.name === 'AbortError') return;
      controls();
      hint.textContent = translate('noiseError');
    });
  }

  for (const button of levels) button.onclick = () => {
    if (level === button.dataset.level) return;
    const running = current && !current.paused;
    if (current?.readyState && !current.seeking) showTime(current.currentTime);
    current?.pause();
    current = null;
    level = button.dataset.level;
    for (const item of levels) item.setAttribute('aria-pressed', item === button);
    if (running) play();
    else controls();
  };
  toggle.onclick = () => {
    if (current && !current.paused) current.pause();
    else play();
  };
  function jump(value) {
    showTime(value);
    if (current?.readyState) current.currentTime = position;
    controls();
  }
  seek.oninput = () => jump(seek.valueAsNumber);
  scene.querySelector('#noise-back').onclick = () => jump(position - 15);
  scene.querySelector('#noise-next').onclick = () => jump(position + 15);

  function reset() {
    current?.pause();
    current = null;
    tracks.clear();
    wave.replaceChildren(...samples[document.documentElement.lang].map((height,i) => {
      const bar = document.createElement('i');
      bar.style.height = height + '%';
      bar.style.setProperty('--offset',(-99.58 * i / 159) + 'cqw');
      return bar;
    }));
    showTime(0);
    controls();
  }
  document.addEventListener('localechange',() => {
    reset();
    const bounds = scene.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < innerHeight) prepare();
  });
  document.addEventListener('visibilitychange',() => { if (document.hidden) current?.pause(); });
  window.addEventListener('pagehide',() => current?.pause());
  new MutationObserver(() => { if (scene.inert) current?.pause(); }).observe(scene,{attributes:true,attributeFilter:['inert']});
  new IntersectionObserver(([entry]) => { if (entry.isIntersecting) prepare(); else current?.pause(); }).observe(scene);
  reset();
})();
