// Library trial demo. Each entry has a sample timestamp and a synthesized clip per language.
(() => {
  const samples = [
    {"time": "00:16", "ko": "저 계단 왼쪽이 저희가 얘기한 자리예요.", "en": "The spot we talked about is just to the left of those stairs.", "ja": "お話ししていた場所は、あの階段の左側です。"},
    {"time": "00:59", "ko": "그 전에 사진 한 장만 더 보시면 좋겠는데, 지수 씨, 혹시 제가 어제 저녁에 보낸 거 받으셨어요?", "en": "Before that, I’d like to show you one more photo. Jisu, did you get the one I sent last night?", "ja": "その前に、もう一枚写真を見てください。ジスさん、昨夜送った写真は届きましたか？"},
    {"time": "00:24", "ko": "계단을 내려오면 안내판이 바로 보이나요?", "en": "Can you see the sign as you come down the stairs?", "ja": "階段を下りると、すぐに案内板が見えますか？"},
    {"time": "01:25", "ko": "저녁에도 글씨가 잘 보이는지 확인해 볼게요.", "en": "I’ll check whether the sign is easy to read in the evening.", "ja": "夕方でも文字が読みやすいか確認してみます。"},
    {"time": "00:42", "ko": "어제는 입구를 지나치는 분이 몇 분 계셨어요.", "en": "A few people walked right past the entrance yesterday.", "ja": "昨日は何人か入口を通り過ぎてしまいました。"},
    {"time": "01:07", "ko": "네, 사진 받았어요. 화면에 띄울게요.", "en": "Yes, I got the photo. I’ll put it up on the screen.", "ja": "はい、写真が届きました。画面に映しますね。"},
  ];
  const names = all('.voice-picker button');
  const list = one('#voice-lines');
  const notice = one('.voice-error');
  const detail = one('[aria-controls="speaker-detail"]');
  const overview = one('[aria-controls="speaker-list"]');
  const status = one('.voice-status');
  const stats = one('#speaker-stats');
  const durations = ['31:31','25:41','24:36'];
  const percentages = ['7.4%', '6.1%', '5.8%'];
  function updatePlayback(button, active) {
    const key = active ? 'stop' : 'play';
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', translate(key) + ' · ' + button.dataset.quote);
    status.textContent = translate(active ? 'voicePlaying' : 'voiceStopped') + ' · ' + button.querySelector('strong').textContent;
  }
  let activeSpeaker = 0;
  let playing;

  function stopVoice() {
    if (!playing) return;
    playing.audio.pause();
    updatePlayback(playing.button, false);
    playing = null;
  }
  function listen(button, index) {
    const same = playing?.button === button;
    stopVoice();
    if (same) return;
    notice.textContent = '';
    const audio = new Audio('./assets/voices/' + language.value + '-' + index + '.mp3');
    playing = {button, audio};
    updatePlayback(button, true);
    audio.onended = () => { if (playing?.audio === audio) stopVoice(); };
    audio.play().catch(() => {
      if (playing?.audio !== audio) return;
      stopVoice();
      notice.textContent = translate('readQuote');
    });
  }
  function showSpeaker(index) {
    stopVoice();
    activeSpeaker = index;
    status.textContent = '';
    one('#speaker-list').dataset.row = index;
    stats.textContent = [names[index].textContent, translate('threeRecordings'), durations[index], percentages[index]].join('  ·  ');
    // Only Lee has a real detail capture. Keep the list and selected speaker in sync.
    detail.hidden = index !== 0;
    overview.parentElement.classList.toggle('list-only',index !== 0);
    notice.textContent = '';
    names.forEach((name, i) => name.setAttribute('aria-pressed', i === index));
    const lines = samples.slice(index * 2, index * 2 + 2).map((sample, i) => {
      const button = document.createElement('button');
      button.setAttribute('aria-pressed','false');
      button.innerHTML = '<span class="voice-play" aria-hidden="true"><svg><use href="#play"/></svg></span><span><strong></strong><span></span></span>';
      button.querySelector('strong').textContent = names[index].textContent + ' · ' + sample.time;
      button.querySelector('span > span').textContent = sample[language.value];
      button.dataset.quote = names[index].textContent + ' ' + sample.time + ' ' + sample[language.value];
      button.setAttribute('aria-label', translate('play') + ' · ' + button.dataset.quote);
      button.onclick = () => listen(button, index * 2 + i);
      return button;
    });
    list.replaceChildren(...lines);
  }

  names.forEach((button, i) => button.onclick = () => {
    if (i && detail.getAttribute('aria-pressed') === 'true') overview.click();
    showSpeaker(i);
  });
  detail.addEventListener('click', () => showSpeaker(0));
  document.addEventListener('localechange', () => showSpeaker(activeSpeaker));
  document.addEventListener('click', event => {
    if (!list.contains(event.target)) stopVoice();
  },true);
  window.addEventListener('pagehide', stopVoice);
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stopVoice();
  }).observe(list);
  showSpeaker(0);
})();
