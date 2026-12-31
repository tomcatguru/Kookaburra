# KookaburraMe

## 첫 번째 제품 원칙

**기록은 쿠카부라미에게 맡기고, 지금 이 순간에 집중하세요.**

녹음하는 동안 사용자가 대화와 배움에 집중할 수 있는지부터 살핍니다. 시작과 종료는 짧게, 녹음 상태는 한눈에 알아볼 수 있게 합니다. 전사와 정리는 녹음이 끝난 뒤에 이어집니다. 알림과 연락을 어디까지 허용할지는 사용자가 정합니다.

## 웹사이트

[웹사이트 열기](https://tomcatguru.github.io/Kookaburra/)

GitHub Pages에서 `main` 브랜치의 `/docs` 폴더를 배포합니다. HTML, CSS, JavaScript만 사용하며 빌드 도구가 필요 없습니다.

## 수정과 확인

- `docs/index.html`에서 제품 정보, 활용 예시, 데모 예문을 관리하고 `docs/style.css`와 `docs/design.css`에서 디자인을 수정합니다.
- `docs/site.js`는 갤러리, 데모, 앱 화면 전환을 처리합니다. 회의 체험 창은 `docs/opening.js`, 화자별 합성 음성 예시는 `docs/speakers.js`에서 관리합니다.
- 로컬 확인은 저장소에서 `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` 실행 후 [미리보기](http://127.0.0.1:8000/)를 엽니다.
- 기기별 기능 설명은 `docs/guide.html`에서 관리합니다. 각 기기의 `section` 안에 고유한 `id`와 `h3` 제목이 있는 `article`을 추가하면 `docs/guide.js`가 목차와 검색에 반영합니다. 기존 링크를 유지하려면 제목을 바꿔도 `id`는 그대로 두세요.
- 출시 전에는 지원 기기 창에서 기기별 가이드로 연결합니다. 앱 출시 시 스토어 링크를 추가하고 첫 화면, 지원 기기 창과 다운로드 FAQ의 안내를 함께 갱신하세요.
- 공개 저장소에 앱의 비공개 코드나 실제 녹음 파일을 넣지 마세요.

## 언어별 문구 관리

- 기본 언어는 한국어입니다. `docs/i18n.js`가 헤더에서 선택한 언어를 브라우저에 저장하고 제품 소개, 기능 가이드와 개인정보 처리방침 사이의 링크에도 반영합니다.
- 개인정보 처리방침 초안은 `docs/privacy.html`과 `docs/privacy.locales.js`에서 관리합니다. 홈과 가이드 하단에서 연결되며 `privacy.html?lang=ko`, `?lang=en`, `?lang=ja`로 언어별 시안을 확인할 수 있습니다. 시행일과 문의 자료 보관 기간을 확정할 때 세 언어의 초안 표기와 `noindex` 설정을 함께 검토하세요.
- 앱 화면은 `docs/assets/`에 한국어 원본을, `docs/assets/en/`과 `docs/assets/ja/`에 같은 이름의 번역본을 저장합니다. 예를 들어 `data-screenshot="transcript"`를 지정한 이미지는 언어별 `transcript.png`를 표시하며, 이미지를 감싼 원본 링크도 함께 바뀝니다.
- 현지화된 캡처가 없는 화면은 `data-example`으로 해당 언어의 SVG 예시와 한국어 원본을 제공합니다. 새 캡처로 교체할 때는 예시 표시와 원본 링크도 함께 확인하세요.
- 한국어 원문은 HTML에 두고, 제품 소개는 `docs/index.locales.js`, 기능 가이드는 `docs/guide.locales.js`에서 같은 키의 영어(`en`)와 일본어(`ja`)를 수정하세요. 자바스크립트에서만 사용하는 문구는 세 언어를 모두 번역 파일에서 관리합니다.
- 새 문구는 `data-i18n="키"`로 연결합니다. 속성에는 `data-i18n-alt`, `data-i18n-aria-label` 등을 사용합니다. 본문 번역은 링크와 강조가 포함된 HTML이므로 신뢰할 수 있는 정적 문구만 넣고, 이벤트가 연결된 버튼이나 입력란은 번역 범위 밖에 두세요.

## 개인 도메인 연결

1. 도메인을 등록하고 GitHub 개인 계정의 **Settings → Pages → Add a domain**에서 DNS TXT로 소유권을 확인합니다.
2. [저장소 Pages 설정](https://github.com/tomcatguru/Kookaburra/settings/pages)의 **Custom domain**에 원하는 호스트 이름을 저장합니다. 브랜치 배포에서는 GitHub가 배포 폴더에 CNAME 파일을 만듭니다. 다음 수정 전에 로컬 저장소에도 해당 커밋을 반영합니다.
3. DNS 관리 화면에서 www를 사용하면 CNAME 대상을 `tomcatguru.github.io`로 지정합니다. 경로와 저장소 이름은 입력하지 않습니다. 최상위 도메인은 [GitHub의 최신 DNS 설정 안내](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)에 따라 A 또는 ALIAS를 연결합니다.
4. DNS 확인과 인증서 발급 후 **Enforce HTTPS**를 켭니다. 기존 주소와 새 주소에서 이미지, 데모, HTTPS 동작을 확인합니다.
5. 일반 링크와 자산은 상대경로라 그대로 작동합니다. 공유 미리보기용 `og:image`는 새 도메인의 `https://www.example.com/assets/sound.jpg` 형식으로 갱신하고 이 문서와 저장소의 홈페이지 링크도 바꿉니다.
