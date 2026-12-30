// Build the table of contents from the public headings so deep links stay in sync.
const contents = document.querySelector('#contents');
const toggle = document.querySelector('#toc-button');
const find = document.querySelector('#find');
const list = document.querySelector('#topic-list');
const suggestions = document.querySelector('#suggestions');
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
  return text.normalize('NFKC').toLowerCase().replace(/[\s·・_?？!！.。-]+/g, '');
}

// Include alternate names even when the reader searches in a different UI language.
const deviceNames = {iphone:'아이폰 アイフォン KookRecorder',watch:'애플워치 アップルウォッチ',mac:'맥 マック KookaburraMe 쿠카부라미'};
const terms = {
  requirements: ['지원 기기','지원 기종','사용 조건','최소 사양','맥 사양','필요 사양','메모리','램','지원 버전','맥북','시스템 요구 사항','iPad','아이패드','M1','8GB','macOS','system requirements','Mac requirements','supported devices','compatibility','memory','RAM','iPad support','対応デバイス','動作環境','対応機種','メモリ','システム要件'],
  import: ['전사','받아쓰기','녹취록','STT','음성 변환','음성 텍스트 변환','텍스트 변환','음성 인식','긴 강의','transcription','transcribe','speech to text','dictation','文字起こし','書き起こし','音声認識','テキスト変換'],
  review: ['화자 이름 변경','이름 바꾸기','화자 변경','목소리 변경','화자 이름 수정','음성 등록','화자 수정','voice enrollment','edit speaker','change speaker name','rename speaker','話者の変更','話者名の変更','声の登録方法','화자','화자 구분','화자 등록','화자 인식','화자 인식 모델','화자 자동 인식','자동 화자 인식','화자별 발언','목소리 등록','목소리 인식','발언자','이름 등록','speaker recognition','automatic speaker recognition','recognize speakers','speaker identification','name speakers','speaker labels','register voice','voice registration','speaker diarization','話者','話者登録','話者認識','話者分離','話者自動認識','声の登録','声を登録','名前の登録'],
  summary: ['회의록','강의 요약','요약','자동 요약','AI 요약','요약 생성','회의 요약','meeting notes','meeting minutes','meeting summary','summarize','AI summary','auto summary','summary','議事録','AI要約','自動要約','会議要約','要約'],
  transfer: ['연결이 안 돼요','연결 안됨','연결 오류','전송이 안 돼요','전송 실패','전송 안됨','cannot connect','can’t connect','transfer failed','接続できない','転送できない','자동 전송','녹음 전송','동기화','파일 보내기','파일 전송','녹음 동기화','transfer recordings','transfer','send files','file transfer','sync','automatic transfer','録音転送','録音を転送','自動転送','同期','ファイル送信'],
  'watch-transfer': ['워치 전송','애플워치 전송','watch transfer','watch 転送'],
  pair: ['페어링','연결','QR','pairing','pair','ペアリング','接続'],
  'control-center': ['제어 센터','잠금 화면','control center','lock screen','コントロールセンター','ロック画面'],
  models: ['비용','추가 요금','요금','사용료','무료','가격','pricing','cost','fees','free','料金','価格','無料','온디바이스 AI','오프라인','모델 설치','on-device AI','offline','install models','オフライン','モデルのインストール'],
  search: ['의미 검색','semantic search','意味検索']
};
function buildTopics() {
  const groups = Array.from(document.querySelectorAll('.manual section'), section => {
    const device = [section.firstElementChild.textContent, ...deviceNames[section.id].split(' ')].map(normalize);
    return {section, device, items:Array.from(section.querySelectorAll('article'), article => ({
      article, title:normalize(article.firstElementChild.textContent),
      body:normalize(article.textContent), aliases:(terms[article.id] || []).map(normalize)
    }))};
  });

  function score(item, device, query, words) {
    if (!query) return 1;
    if (device.includes(query)) return 7;
    if (item.title === query || item.aliases.includes(query)) return 6;
    if (item.title.includes(query)) return 5;
    if (item.aliases.some(term => term.includes(query))) return 4;
    if (item.body.includes(query)) return 3;
    if (words.every(word => device.some(name => name.includes(word)) || item.title.includes(word) ||
         item.aliases.some(term => term.includes(word)))) return 2;
    return words.every(word => device.some(name => name.includes(word)) || item.body.includes(word)) ? 1 : 0;
  }
  function filterTopics() {
    const query = normalize(find.value);
    const words = find.value.trim().split(/\s+/).map(normalize);
    let count = 0;
    const matches = [];
    for (const {section,device,items} of groups) {
      const ranked = items.map(item => ({item, rank:score(item, device, query, words)}))
        .filter(match => match.rank).sort((a,b) => b.rank-a.rank);
      if (!ranked.length) continue;
      const group = document.createElement('div');
      topicLink(section, group).className = 'group-title';
      ranked.forEach(({item}) => topicLink(item.article, group));
      count += ranked.length;
      matches.push({group, rank:ranked[0].rank});
    }
    list.replaceChildren(...matches.sort((a,b) => b.rank-a.rank).map(match => match.group));
    const result = count === 0 ? 'noResults' : count === 1 ? 'oneResult' : 'results';
    suggestions.hidden = !!query && count > 0;
    suggestions.querySelector('strong').textContent = translate(query && !count ? 'suggestedTopics' : 'popularTopics');
    status.textContent = query ? translate(result).replace('{count}', count) : '';
    highlightTopic();
    if (query || find === document.activeElement) list.scrollTop = 0;
  }
  find.oninput = filterTopics;
  filterTopics();
}

function closeTopics() {
  toggle.setAttribute('aria-expanded', 'false');
}

toggle.onclick = () => {
  toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
};
find.onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    list.querySelector('a:not(.group-title)')?.click();
  }
};
contents.onkeydown = event => {
  if (event.key === 'Escape' && compact.matches && !find.value) {
    closeTopics();
    toggle.focus();
  }
};
document.addEventListener('click', event => {
  const link = event.target.closest('#topics a');
  if (event.target.closest('a') || !contents.contains(event.target)) closeTopics();
  if (link) {
    const target = document.getElementById(link.hash.slice(1));
    target.tabIndex = -1;
    target.focus({preventScroll:true});
  }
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
