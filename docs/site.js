const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('#menu');
const toggle = one('#toggle');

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
const navObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const link of all('#menu a')) {
      if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
}, {rootMargin:'-15% 0px -55% 0px'});
all('main > section').forEach(section => navObserver.observe(section));

// Highlight gallery
const slides = all('.gallery article');
let current = 0;
const dots = slides.map((slide, index) => {
  const dot = document.createElement('button');
  dot.setAttribute('aria-label', slide.querySelector('.eyebrow').textContent);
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
one('#features').onkeydown = event => {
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

const examples = all('.samples button');
examples.forEach((button,index) => button.onclick = () => {
  examples.forEach(b => b.setAttribute('aria-pressed',b === button));
  all('.sheet article').forEach((article,i) => article.hidden = i !== index);
});
