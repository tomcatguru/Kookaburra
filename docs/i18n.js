// Keep the original Korean HTML usable without JavaScript.
const language = document.querySelector('#language');
const languageKey = 'kookaburraMe.language';
const localized = [];
const screenshots = document.querySelectorAll('img[data-screenshot]');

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
  if (document.documentElement.lang === language.value) return;
  document.documentElement.lang = language.value;
  language.setAttribute('aria-label', {ko:'언어 선택', en:'Select language', ja:'言語を選択'}[language.value]);
  for (const {element, attribute, key} of localized) {
    if (attribute) element.setAttribute(attribute, translate(key));
    // Only static, site-authored messages contain inline formatting and links.
    else element.innerHTML = translate(key);
  }
  const folder = language.value === 'ko' ? './assets/' : './assets/' + language.value + '/';
  for (const image of screenshots) {
    image.src = folder + image.dataset.screenshot + '.png';
    const original = image.closest('a');
    if (original) original.href = image.src;
  }
  document.dispatchEvent(new Event('localechange'));
}

function restoreLanguage() {
  let saved = document.documentElement.lang;
  // When storage is disabled, the selector still works on the current page.
  try { saved = localStorage.getItem(languageKey); } catch {}
  applyLanguage(saved);
}

language.onchange = () => {
  applyLanguage(language.value);
  try { localStorage.setItem(languageKey, language.value); } catch {}
};
restoreLanguage();
document.documentElement.classList.add('localized');
language.parentElement.hidden = false;
window.addEventListener('pageshow', event => {
  if (event.persisted) restoreLanguage();
});
