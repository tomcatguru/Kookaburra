// Keep the original Korean HTML usable without JavaScript.
const language = document.querySelector('#language');
const languageKey = 'kookaburraMe.language';
const assets = './assets/';
// file: pages can have separate storage. Carry the language across pages.
function connectPages() {
  for (const a of document.querySelectorAll('a[href^="./"]')) {
    const path = a.getAttribute('href').split(/[?#]/)[0];
    if (!['./index.html', './guide.html', './roadmap.html', './privacy.html'].includes(path)) continue;
    const params = new URLSearchParams(a.search);
    params.set('lang', language.value);
    a.setAttribute('href', path + '?' + params + a.hash);
  }
}

const localized = [];
const screenshots = document.querySelectorAll('img[data-screenshot]');

// Preserve the supplied captures for Korean and the original-image links.
// Other languages use labeled illustrations only where native captures are missing.
const examples = document.querySelectorAll('img[data-example]');
for (const image of examples) image.dataset.original = image.getAttribute('src');

for (const attribute of ['', 'content', 'alt', 'aria-label', 'aria-roledescription', 'placeholder', 'data-title']) {
  const marker = attribute ? 'data-i18n-' + attribute : 'data-i18n';
  for (const element of document.querySelectorAll('[' + marker + ']')) {
    const key = element.getAttribute(marker);
    const message = translations[key];
    if (!message) continue;
    message.ko = attribute ? element.getAttribute(attribute) : element.innerHTML;
    localized.push({element, attribute, key});
  }
}

function translate(key) {
  const message = translations[key];
  return message[document.documentElement.lang] ?? message.ko;
}

function applyLanguage(value) {
  language.value = ['ko', 'en', 'ja'].includes(value) ? value : 'ko';
  if (document.documentElement.lang === language.value) return connectPages();
  document.documentElement.lang = language.value;
  language.setAttribute('aria-label', {ko:'언어 선택', en:'Select language', ja:'言語を選択'}[language.value]);
  for (const {element, attribute, key} of localized) {
    if (attribute) element.setAttribute(attribute, translate(key));
    // Only static, site-authored messages contain inline formatting and links.
    else element.innerHTML = translate(key);
  }
  const folder = assets + (language.value === 'ko' ? '' : language.value + '/');
  for (const image of screenshots) {
    image.src = folder + image.dataset.screenshot + '.png';
    const original = image.closest('a');
    if (original) original.href = image.src;
  }
  const demoFolder = assets + language.value + '/';
  for (const image of examples) {
    image.src = language.value === 'ko' ? image.dataset.original : demoFolder + image.dataset.example + '.svg';
    const link = image.closest('a');
    if (link) link.href = image.src;
  }
  connectPages();
  document.dispatchEvent(new Event('localechange'));
}

function restoreLanguage() {
  let saved = document.documentElement.lang;
  // When storage is disabled, the selector still works on the current page.
  try { saved = localStorage.getItem(languageKey); } catch {}
  applyLanguage(new URLSearchParams(location.search).get('lang') || saved);
}

language.onchange = () => {
  applyLanguage(language.value);
  const params = new URLSearchParams(location.search);
  params.set('lang', language.value);
  try { history.replaceState(null, '', '?' + params + location.hash); } catch {}
  try { localStorage.setItem(languageKey, language.value); } catch {}
};
restoreLanguage();
document.documentElement.classList.add('localized');
language.parentElement.hidden = false;
window.addEventListener('pageshow', event => {
  if (event.persisted) restoreLanguage();
});
