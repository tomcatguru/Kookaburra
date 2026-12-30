const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('#menu');
const toggle = one('#toggle');

const release = one('#release');
for (const store of all('.actions a[href="#download"]')) {
  store.setAttribute('aria-haspopup', 'dialog');
  store.onclick = event => {
    event.preventDefault();
    const device = store.id.replace('-store', '');
    one('#release-title').textContent = translate(device + 'Release');
    release.querySelector('a').href = './guide.html#' + device;
    release.showModal();
  };
}

function setMenu(open) {
  toggle.setAttribute('aria-expanded', open);
  menu.classList.toggle('open', open);
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
const sections = all('main > section');
const navObserver = new IntersectionObserver(() => {
  // Two sections can overlap the observation area when scrolling back up.
  const current = sections.find(section => section.getBoundingClientRect().bottom > innerHeight * .15);
  const activeId = ['presence', 'on-device'].includes(current?.id) ? 'overview' : current?.id;
  for (const link of all('#menu a')) {
    if (activeId && link.hash === '#' + activeId) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}, {rootMargin:'-15% 0px -55% 0px'});
sections.forEach(section => navObserver.observe(section));

// Highlight gallery
const slides = all('.gallery article');
let current = 0;
const dots = slides.map((slide, index) => {
  const dot = document.createElement('button');
  dot.onclick = () => showSlide(index);
  one('.dots').append(dot);
  return dot;
});
function showSlide(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.hidden = i !== current;
    slide.classList.toggle('active', i === current);
    dots[i].setAttribute('aria-pressed', i === current);
  });
}
const linkedSlide = () => slides.findIndex(slide => slide.id && '#' + slide.id === location.hash);
showSlide(Math.max(0, linkedSlide()));
window.addEventListener('hashchange', () => {
  const index = linkedSlide();
  if (index === -1) return;
  showSlide(index);
  slides[index].scrollIntoView({block:'center'});
});
one('#prev').onclick = () => showSlide(current - 1);
one('#next').onclick = () => showSlide(current + 1);
one('#highlights').onkeydown = event => {
  if (!event.target.closest('.controls, .dots')) return;
  if (event.key === 'ArrowLeft') showSlide(current - 1);
  if (event.key === 'ArrowRight') showSlide(current + 1);
};
let touch;
one('.gallery').ontouchstart = event => { touch = event.touches[0]; };
one('.gallery').ontouchend = event => {
  if (!touch) return;
  const dx = touch.clientX - event.changedTouches[0].clientX;
  const dy = touch.clientY - event.changedTouches[0].clientY;
  if (Math.abs(dx) > Math.max(42, Math.abs(dy))) showSlide(current + Math.sign(dx));
  touch = null;
};

function updateExamples() {
  slides.forEach((slide, i) => dots[i].textContent = slide.querySelector('.eyebrow').textContent);
  one('#phone-full').textContent = all('#phone-speakers p > span')
    .map(line => line.textContent).join(document.documentElement.lang === 'ja' ? '' : ' ');
}
updateExamples();

for (const group of all('.word-map, .queries, .phone .switch, .study-mac .switch')) {
  const buttons = group.querySelectorAll('button');
  for (const button of buttons) {
    button.onclick = () => {
      for (const choice of buttons) {
        const selected = choice === button;
        choice.setAttribute('aria-pressed', selected);
        document.getElementById(choice.getAttribute('aria-controls')).hidden = !selected;
      }
    };
  }
}

const followUp = one('.follow-example');
const answer = one('#connect-answer');
const answerState = one('#answer-state');
function updateAnswer() {
  const resolved = followUp.classList.contains('resolved');
  answerState.textContent = translate(resolved ? 'resolved' : 'openState');
  answer.textContent = translate(resolved ? 'reopen' : 'resolve');
}
answer.onclick = () => {
  followUp.classList.toggle('resolved');
  updateAnswer();
};

// Example transcript and optional on-device speech
const listen = one('#listen');
const lines = all('.line');
const hint = one('#hint');
const synth = window.speechSynthesis;
const bars = Array.from({length:88}, (_, i) => {
  const bar = document.createElement('i');
  const height = Math.abs(Math.sin(.23*i) * Math.cos(.48*i) * Math.cos(i*1.75));
  bar.style.height = (10 + 89*height) + '%';
  one('#spectrum').append(bar);
  return bar;
});
let voices = [];
function updateVoices() {
  const lang = document.documentElement.lang;
  voices = synth?.getVoices().filter(v => v.localService && v.lang.toLowerCase().split(/[-_]/)[0] === lang) ?? [];
  hint.textContent = translate(voices.length ? 'speechHint' : 'hint');
}
updateVoices();
synth?.addEventListener('voiceschanged',updateVoices);
let playing = false;
let timer;
let run = 0;
function selectLine(index) {
  lines.forEach((line,i) => line.classList.toggle('active', i === index));
  bars.forEach((bar,i) => bar.classList.toggle('lit', i < bars.length*(index+1)/lines.length));
  one('#counter').textContent = (index+1)+' / '+lines.length;
}
function stop() {
  run++;
  clearTimeout(timer);
  if (playing && voices.length) synth.cancel();
  playing = false;
  listen.classList.remove('playing');
  listen.setAttribute('aria-label',translate('play'));
}
function showPanel(id) {
  all('.panel').forEach(panel => panel.hidden = panel.id !== id);
  all('[data-show]').forEach(button => button.setAttribute('aria-pressed',button.dataset.show === id));
}
function play(index, single = false) {
  stop();
  showPanel('script');
  playing = true;
  listen.classList.add('playing');
  listen.setAttribute('aria-label',translate('stop'));
  const token = run;
  function read(i) {
    if (run !== token) return;
    if (i === lines.length) return stop();
    selectLine(i);
    const advance = () => {
      if (token !== run) return;
      clearTimeout(timer);
      if (single) stop();
      else read(i+1);
    };
    if (!voices.length) {
      hint.textContent = translate('noVoice');
      timer = setTimeout(advance, 3200);
      return;
    }
    const text = lines[i].querySelector('span').textContent;
    const message = new SpeechSynthesisUtterance(text);
    message.voice = voices[(i % 3) % voices.length];
    message.lang = message.voice.lang;
    message.onend = advance;
    message.onerror = () => {
      if (token !== run) return;
      hint.textContent = translate('speechError');
      clearTimeout(timer);
      timer = setTimeout(advance, 3200);
    };
    timer = setTimeout(advance, 9000);
    synth.speak(message);
  }
  read(index);
}
listen.onclick = () => playing ? stop() : play(0);
lines.forEach((line,i) => line.onclick = () => play(i,true));
all('[data-show]').forEach(button => button.onclick = () => {
  stop();
  showPanel(button.dataset.show);
});
all('[data-source]').forEach(button => button.onclick = () => {
  const index = Number(button.dataset.source);
  showPanel('script');
  selectLine(index);
  lines[index].focus({preventScroll:true});
});
all('#tasks input').forEach(input => input.onchange = () => {
  one('#count').textContent = all('#tasks input:checked').length + ' / 2';
});
window.addEventListener('pagehide',stop);
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting && playing) stop();
}).observe(one('.window'));

// Each chapter has a reading interval on either side of its transition.
// Use native scrolling, including for keyboard and touch navigation.
const features = one('#features');
const tour = one('.tour');
const scenes = all('.scenes article');
const steps = all('.steps button');
const screens = scenes.map(scene => scene.querySelector('.screen'));
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const clamp = n => Math.min(1, Math.max(0, n));
const smooth = n => n*n*(3 - 2*n);
const stage = one('.scenes');
const progressRule = document.createElement('span');
progressRule.className = 'scene-progress';
tour.append(progressRule);
const travel = scenes.length - .6; // finish with space to inspect the final view
features.style.setProperty('--travel', Math.round(travel * 100) + 'svh');
let frame = 0;
let active = -1;
let lastProgress;
let pinned = false;

function measureTour() {
  const inset = parseFloat(getComputedStyle(tour).top);
  const distance = features.offsetHeight - tour.offsetHeight;
  return {start:features.getBoundingClientRect().top - inset, distance};
}

function renderTour() {
  frame = 0;
  if (!pinned) return;
  const {start,distance} = measureTour();
  const progress = Math.max(-1, Math.min(travel, -start/distance * travel));
  if (lastProgress === progress) return;
  lastProgress = progress;
  tour.style.setProperty('--progress',clamp(progress/travel));
  const selected = Math.max(0, Math.round(progress));
  const entry = smooth(clamp(1 + progress * 1.45));

  if (selected !== active) {
    active = selected;
    tour.style.setProperty('--active-tone', 'rgb(' + scenes[active].style.getPropertyValue('--tone') + ')');
    steps.forEach((button,i) => {
      button.setAttribute('aria-pressed', i === active);
      scenes[i].inert = i !== active;
    });
  }

  // Scrub the entrance and close-up continuously. Chapter changes finish
  // even if the reader stops exactly between two scroll positions.
  const offset = 1 - entry;
  const focus = smooth(clamp((progress - active - .025) / .29));
  const screen = screens[active];
  if (screen) {
    const detail = Number(screen.querySelector('img').dataset.detail);
    screen.style.setProperty('--detail', 1 + (detail - 1) * focus);
  }
  stage.style.setProperty('--entry', entry);
  stage.style.setProperty('--rise', (offset * 65) + 'px');
}

function requestTour() {
  if (pinned && !frame) frame = requestAnimationFrame(renderTour);
}

function fitTour() {
  pinned = motion.matches && innerHeight >= 610;
  features.classList.toggle('pinned', pinned);
  // The decorative glow overflows the scene, so measure just its content.
  if (pinned && stage.offsetHeight + one('.tour-foot').offsetHeight +
      parseFloat(getComputedStyle(tour).rowGap) + 12 > tour.clientHeight) {
    pinned = false;
    features.classList.remove('pinned');
  }
  active = -1;
  lastProgress = undefined;
  if (pinned) renderTour();
  else scenes.forEach((scene,i) => {
    scene.inert = false;
    screens[i]?.style.removeProperty('--detail');
  });
}
function goToScene(i, behavior) {
  if (!pinned) return scenes[i].scrollIntoView({block:'center',behavior});
  const {start,distance} = measureTour();
  window.scrollBy({top:start + distance * i / travel,behavior});
}
steps.forEach((step,i) => step.onclick = () => goToScene(i,'smooth'));
function openLinkedScene() {
  const index = scenes.findIndex(scene => scene.id && '#' + scene.id === location.hash);
  if (index >= 0) goToScene(index,'instant');
}
window.addEventListener('load',openLinkedScene);
window.addEventListener('hashchange',openLinkedScene);
window.addEventListener('scroll',requestTour,{passive:true});
window.addEventListener('resize',fitTour);
window.addEventListener('pageshow',fitTour);
motion.addEventListener('change',fitTour);
fitTour();

// Native modal provides focus containment and Escape handling.
const zoom = one('#zoom');
const zoomBody = one('.zoom-body');
const zoomButton = one('.zoom-body button');
const zoomImage = one('.zoom-body img');
const teamViews = one('#team-views');
const teamChoices = all('#team-views button');
one('#teamwork button').onclick = () => teamChoices[0].click();
for (const choice of teamChoices) {
  choice.onclick = () => openZoom(choice, translate('teamScreens'));
}
function openZoom(screen, title) {
  const image = screen.querySelector('img');
  teamViews.hidden = !teamViews.contains(screen);
  if (!teamViews.hidden) {
    for (const choice of teamChoices) choice.setAttribute('aria-pressed', choice === screen);
    teamViews.querySelector('p').textContent = image.alt;
  }
  zoomImage.src = image.src;
  zoomImage.alt = image.alt;
  zoomButton.style.setProperty('--ratio', image.getAttribute('width') / image.getAttribute('height'));
  zoomButton.setAttribute('aria-pressed','false');
  zoomButton.setAttribute('aria-label',translate('zoomIn'));
  one('.zoom-bar strong').textContent = 'KookaburraMe · ' + title;
  if (!zoom.open) zoom.showModal();
  zoomBody.scrollTo(0,0);
}
screens.forEach((screen,i) => {
  if (screen) screen.onclick = () => openZoom(screen, steps[i].textContent);
});
const wordScreen = one('.recording .screen');
wordScreen.onclick = () => openZoom(wordScreen, wordScreen.dataset.title);
one('.zoom-bar .close').onclick = () => zoom.close();
zoomBody.onclick = event => { if (event.target === zoomBody) zoom.close(); };
zoomButton.onclick = event => {
  const enlarge = zoomButton.getAttribute('aria-pressed') !== 'true';
  const x = event.detail ? event.offsetX / zoomButton.clientWidth : .5;
  const y = event.detail ? event.offsetY / zoomButton.clientHeight : .5;
  zoomButton.setAttribute('aria-pressed',enlarge);
  zoomButton.setAttribute('aria-label',translate(enlarge ? 'zoomOut' : 'zoomIn'));
  zoomBody.scrollTo(zoomButton.clientWidth*x - zoomBody.clientWidth/2,zoomButton.clientHeight*y - zoomBody.clientHeight/2);
};

document.addEventListener('localechange', () => {
  stop();
  updateVoices();
  updateExamples();
  updateAnswer();
  fitTour();
});
