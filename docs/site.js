const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('#menu');
const toggle = one('#toggle');

const release = one('#release');
for (const button of all('[data-support]')) {
  button.onclick = () => release.showModal();
}

const compactMenu = matchMedia('(max-width: 1300px)');
const deviceMenu = one('.nav-devices');
function setMenu(open) {
  if (!open) deviceMenu.open = false;
  toggle.setAttribute('aria-expanded', open);
  menu.classList.toggle('open', open);
  if (open) {
    menu.scrollTop = 0;
    menu.querySelector('a').focus({preventScroll:true});
  }
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'));
compactMenu.addEventListener('change', () => setMenu(false));
document.addEventListener('click', event => {
  if (event.target.closest('.nav-devices summary')) return;
  deviceMenu.open = false;
  if (!menu.classList.contains('open') || toggle.contains(event.target)) return;
  const link = event.target.closest('#menu a');
  setMenu(false);
  if (link?.getAttribute('href').startsWith('#')) {
    const target = document.querySelector(link.hash);
    target.tabIndex = -1;
    target.focus({preventScroll:true});
  }
});
document.addEventListener('focusin', event => {
  if (!deviceMenu.contains(event.target)) deviceMenu.open = false;
  if (menu.classList.contains('open') && !menu.contains(event.target) && event.target !== toggle) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (deviceMenu.open && event.key === 'Escape') {
    event.preventDefault();
    deviceMenu.open = false;
    deviceMenu.querySelector('summary').focus();
    return;
  }
  if (!menu.classList.contains('open')) return;
  const edge = event.shiftKey ? menu.firstElementChild : menu.lastElementChild;
  if (event.key === 'Escape' || (event.key === 'Tab' && event.target === edge)) {
    event.preventDefault();
    setMenu(false);
    toggle.focus();
  }
});
const sections = all('main > section');
const navObserver = new IntersectionObserver(() => {
  // Two sections can overlap the observation area when scrolling back up.
  const current = sections.find(section => section.getBoundingClientRect().bottom > innerHeight * .15);
  const activeId = current?.id === 'presence' ? 'overview' : current?.id;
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

for (const group of all('.word-map, .queries, .phone .switch, .study-mac .switch, .speaker-viewer .switch')) {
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

one('[data-i18n="reviewSearch"]').closest('a').addEventListener('click', () => {
  one('[aria-controls="match-study"]').click();
});

const followUp = one('.follow-example');
const answer = one('#connect-answer');
const answerState = one('#answer-state');
// All meeting views use the same page-local decision and task state.
const taskInputs = all('#tasks input');
// The quick, full and inline meeting demos share one result.
const finish = one('#demo-finish');
const meeting = one('#meeting-preview');
const modalFinish = finish.cloneNode(true);
modalFinish.id = 'modal-finish';
meeting.append(modalFinish);
function updateFinish() {
  const done = followUp.classList.contains('resolved') && taskInputs.every(input => input.checked);
  const justCompleted = done && finish.hidden;
  finish.hidden = modalFinish.hidden = !done;
  one('#reset-sample').hidden = done;
  if (!done) return;
  for (const el of modalFinish.querySelectorAll('[data-i18n]')) el.textContent = translate(el.dataset.i18n);
  if (justCompleted) {
    const result = meeting.open ? modalFinish : finish;
    const heading = result.querySelector('h3');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    result.scrollIntoView({block:'nearest'});
  }
}
finish.querySelector('.restart').onclick = () => {
  resetMeeting();
  one('[data-show="script"]').focus();
};
modalFinish.querySelector('a').onclick = () => meeting.close();
function setTask(index, checked) {
  taskInputs[index].checked = checked;
  one('#count').textContent = taskInputs.filter(input => input.checked).length + ' / 2';
  updateFinish();
}
function setDecision(resolved) {
  followUp.classList.toggle('resolved', resolved);
  updateAnswer();
}
function resetMeeting() {
  stop();
  setDecision(false);
  taskInputs.forEach((_,i) => setTask(i,false));
  showPanel('script');
  selectLine(-1);
  updateVoices();
}
function updateAnswer() {
  const resolved = followUp.classList.contains('resolved');
  updateFinish();
  answerState.textContent = translate(resolved ? 'resolved' : 'openState');
  answer.textContent = translate(resolved ? 'reopen' : 'resolve');
  one('#quick-result').textContent = answerState.textContent;
  one('#quick-resolve').textContent = answer.textContent;
  one('#summary [data-i18n="unresolved"]').textContent = translate(resolved ? 'linkedLabel' : 'unresolved');
  one('#summary [data-i18n="liveQuestion"]').textContent = translate(resolved ? 'resolved' : 'liveQuestion');
}
answer.onclick = one('#quick-resolve').onclick = () => setDecision(!followUp.classList.contains('resolved'));
one('#reset-sample').onclick = resetMeeting;
updateAnswer();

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
taskInputs.forEach((input,i) => input.onchange = () => setTask(i,input.checked));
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

// Small screens move by chapter instead of requiring five screenfuls of scrolling.
let compact = false;
let chapter = 0;
function selectChapter(index) {
  chapter = (index + scenes.length) % scenes.length;
  scenes.forEach((scene,i) => {
    scene.inert = i !== chapter;
    steps[i].setAttribute('aria-pressed', i === chapter);
  });
  one('#scene-number').textContent = (chapter + 1) + ' / ' + scenes.length;
  tour.style.setProperty('--active-tone', 'rgb(' + scenes[chapter].style.getPropertyValue('--tone') + ')');
}
function fitTour() {
  compact = motion.matches && innerWidth <= 900;
  features.classList.toggle('compact',compact);
  pinned = motion.matches && !compact && innerHeight >= 610;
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
  else if (compact) selectChapter(chapter);
  else scenes.forEach((scene,i) => {
    scene.inert = false;
    screens[i]?.style.removeProperty('--detail');
  });
}
function goToScene(i, behavior) {
  if (compact) {
    selectChapter(i);
    if (behavior === 'instant' || features.getBoundingClientRect().top < -42)
      features.scrollIntoView({behavior:'instant'});
    return;
  }
  if (!pinned) return scenes[i].scrollIntoView({block:'center',behavior});
  const {start,distance} = measureTour();
  window.scrollBy({top:start + distance * i / travel,behavior});
}
steps.forEach((step,i) => step.onclick = () => goToScene(i,'smooth'));
one('#previous-scene').onclick = () => goToScene(chapter - 1);
one('#next-scene').onclick = () => goToScene(chapter + 1);
function openLinkedScene() {
  if (location.hash === '#download') one('#download').open = true;
  if (location.hash === '#features' && compact) selectChapter(0);
  const index = scenes.findIndex(scene => scene.id && '#' + scene.id === location.hash);
  if (index >= 0) goToScene(index,'instant');
}
window.addEventListener('load',openLinkedScene);
window.addEventListener('hashchange',openLinkedScene);
// A repeated anchor does not fire hashchange after moving to a different chapter.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash) openLinkedScene();
});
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
  const original = one('#zoom-original');
  original.hidden = !image.dataset.original || language.value === 'ko';
  if (!original.hidden) original.href = image.dataset.original;
  else original.removeAttribute('href');
  zoomImage.src = image.src;
  zoomImage.alt = image.alt;
  zoomButton.style.setProperty('--ratio', image.getAttribute('width') / image.getAttribute('height'));
  zoomButton.setAttribute('aria-pressed','false');
  zoomButton.setAttribute('aria-label',translate('zoomIn'));
  one('.zoom-bar strong').textContent = 'KookaburraMe · ' + title;
  if (!zoom.open) zoom.showModal();
  // Open at reading size on phones, centered on the relevant part of the capture.
  if (matchMedia('(max-width: 600px)').matches) {
    zoomButton.setAttribute('aria-pressed','true');
    zoomButton.setAttribute('aria-label',translate('zoomOut'));
    const row = image.closest('#speaker-list')?.dataset.row;
    const x = row != null ? (language.value === 'ko' ? .47 : .6) : .50;
    const y = row != null ? (language.value === 'ko' ? .17 + .03*row : .30 + .06*row) : .38;
    zoomBody.scrollTo(zoomButton.clientWidth*x - zoomBody.clientWidth/2,zoomButton.clientHeight*y - zoomBody.clientHeight/2);
  } else zoomBody.scrollTo(0,0);
}
one('#summary-screen').onclick = () => openZoom(one('#summary-screen'),translate('proofLabel'));
for (const screen of all('.speaker-viewer .screen')) {
  screen.onclick = () => openZoom(screen, one('.speaker-viewer [aria-pressed=true]').textContent);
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
