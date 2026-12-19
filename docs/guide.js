// Build the table of contents from the public headings so deep links stay in sync.
const contents = document.querySelector('#contents');
const toggle = document.querySelector('#toc-button');
const find = document.querySelector('#find');
const list = document.querySelector('#topic-list');
const status = document.querySelector('#search-status');
const compact = matchMedia('(max-width: 760px)');

function topicLink(topic, container) {
  const link = document.createElement('a');
  link.href = '#' + topic.id;
  link.textContent = topic.firstElementChild.textContent;
  container.append(link);
  return link;
}

function normalize(text) {
  return text.toLowerCase().replace(/\s+/g, '');
}

const aliases = {iphone:'아이폰 アイフォン KookRecorder',watch:'애플워치 アップルウォッチ',mac:'맥 マック'};
let groups;
function buildTopics() {
  list.replaceChildren();
  groups = Array.from(document.querySelectorAll('.manual section'), section => {
    const group = document.createElement('div');
    const heading = topicLink(section, group);
    heading.className = 'group-title';
    const items = Array.from(section.querySelectorAll('article'), article => ({
      link: topicLink(article, group),
      text: normalize(heading.textContent + ' ' + aliases[section.id] + ' ' + article.textContent)
    }));
    list.append(group);
    return {group, items};
  });
  filterTopics();
  highlightTopic();
}

function filterTopics() {
  const words = find.value.trim().toLowerCase().split(/\s+/);
  let count = 0;
  for (const {group, items} of groups) {
    for (const {link, text} of items) {
      link.hidden = !words.every(word => text.includes(word));
      if (!link.hidden) count++;
    }
    group.hidden = items.every(item => item.link.hidden);
  }
  const result = count === 0 ? 'noResults' : count === 1 ? 'oneResult' : 'results';
  status.textContent = find.value.trim() ? translate(result).replace('{count}', count) : '';
  list.scrollTop = 0;
}

function closeTopics() {
  toggle.setAttribute('aria-expanded', 'false');
}

toggle.onclick = () => {
  toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
};
find.oninput = filterTopics;
find.onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing) {
    list.querySelector('div:not([hidden]) a:not(.group-title):not([hidden])')?.click();
  }
};
contents.onkeydown = event => {
  if (event.key === 'Escape' && compact.matches && !find.value) {
    closeTopics();
    toggle.focus();
  }
};
document.addEventListener('click', event => {
  if (event.target.closest('a') || !contents.contains(event.target)) closeTopics();
});
function highlightTopic() {
  for (const link of list.querySelectorAll('a')) {
    if (link.hash === location.hash) {
      link.setAttribute('aria-current','location');
      const offset = link.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (offset < 0 || offset + link.offsetHeight > list.clientHeight) {
        list.scrollTop += offset - 12;
      }
    }
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', highlightTopic);
document.addEventListener('localechange', buildTopics);
buildTopics();
