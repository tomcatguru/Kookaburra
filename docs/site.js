const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('#menu');
const toggle = one('#toggle');

const release = one('#release');
for (const store of all('.actions a[href="#download"]')) {
  store.setAttribute('aria-haspopup', 'dialog');
  store.onclick = event => {
    event.preventDefault();
    const phone = store.id === 'iphone-store';
    one('#release-title').textContent = phone ? 'iPhone 앱 출시 예정' : 'Mac 앱 출시 예정';
    release.querySelector('a').href = './guide.html#' + (phone ? 'iphone' : 'mac');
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
  for (const link of all('#menu a')) {
    if (current && link.hash === '#' + current.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}, {rootMargin:'-15% 0px -55% 0px'});
sections.forEach(section => navObserver.observe(section));

// Highlight gallery
const slides = all('.gallery article');
let current = 0;
const dots = slides.map((slide, index) => {
  const dot = document.createElement('button');
  dot.textContent = slide.querySelector('.eyebrow').textContent;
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
showSlide(0);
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

one('#phone-full').textContent = all('#phone-speakers span')
  .map(line => line.textContent).join(' ');

for (const group of all('.word-map, .queries, .phone .switch')) {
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
const openQuestion = answerState.textContent;
const connectLabel = answer.textContent;
answer.onclick = () => {
  const resolved = followUp.classList.toggle('resolved');
  answerState.textContent = resolved ? '해결됨 · 공개일 오후 2시 라이브 방송' : openQuestion;
  answer.textContent = resolved ? '질문 다시 열기' : connectLabel;
};

// Example transcript and optional in-browser Korean speech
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
  voices = synth?.getVoices().filter(v => v.localService && /^ko/i.test(v.lang)) ?? [];
  if (voices.length) hint.textContent = '미리 작성한 예시입니다. 재생 버튼이나 발언을 누르면 기기의 합성 음성으로 읽어 줍니다.';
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
  listen.setAttribute('aria-label','예시 대화 재생');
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
  listen.setAttribute('aria-label','예시 대화 정지');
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
      hint.textContent = '이 브라우저에는 한국어 음성이 없어 대화를 자막으로 보여드립니다.';
      timer = setTimeout(advance, 3200);
      return;
    }
    const text = lines[i].querySelector('span').textContent;
    const message = new SpeechSynthesisUtterance(text);
    message.voice = voices[(i % 3) % voices.length];
    message.lang = 'ko-KR';
    message.onend = advance;
    message.onerror = () => {
      if (token !== run) return;
      hint.textContent = '음성 재생이 어려워 대화를 자막으로 보여드립니다.';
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
const screens = all('.scenes .screen');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const clamp = n => Math.min(1, Math.max(0, n));
const smooth = n => n*n*(3 - 2*n);
const stage = one('.scenes');
const progressRule = document.createElement('span');
progressRule.className = 'scene-progress';
tour.append(progressRule);
const travel = scenes.length - .6; // finish with space to inspect the final view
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
  const detail = [2.4, 2.05, 2.05, 1.79][active];
  screens[active].style.setProperty('--detail', 1 + (detail - 1) * focus);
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
    screens[i].style.removeProperty('--detail');
  });
}
steps.forEach((step,i) => step.onclick = () => {
  const {start,distance} = measureTour();
  window.scrollBy({top:start + distance * i / travel,behavior:'smooth'});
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
function openZoom(screen, title) {
  const image = screen.querySelector('img');
  zoomImage.src = image.src;
  zoomImage.alt = image.alt;
  zoomButton.style.setProperty('--ratio', image.getAttribute('width') / image.getAttribute('height'));
  zoomButton.setAttribute('aria-pressed','false');
  zoomButton.setAttribute('aria-label','화면 확대');
  one('.zoom-bar strong').textContent = 'KookaburraMe · ' + title;
  zoom.showModal();
  zoomBody.scrollTo(0,0);
}
screens.forEach((screen,i) => screen.onclick = () => openZoom(screen, steps[i].textContent));
const wordScreen = one('.recording .screen');
wordScreen.onclick = () => openZoom(wordScreen, wordScreen.dataset.title);
one('.zoom-bar .close').onclick = () => zoom.close();
zoomBody.onclick = event => { if (event.target === zoomBody) zoom.close(); };
zoomButton.onclick = event => {
  const enlarge = zoomButton.getAttribute('aria-pressed') !== 'true';
  const x = event.detail ? event.offsetX / zoomButton.clientWidth : .5;
  const y = event.detail ? event.offsetY / zoomButton.clientHeight : .5;
  zoomButton.setAttribute('aria-pressed',enlarge);
  zoomButton.setAttribute('aria-label',enlarge ? '화면 축소' : '화면 확대');
  zoomBody.scrollTo(zoomButton.clientWidth*x - zoomBody.clientWidth/2,zoomButton.clientHeight*y - zoomBody.clientHeight/2);
};
