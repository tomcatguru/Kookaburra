# KookaburraMe

[웹사이트 열기](https://tomcatguru.github.io/Kookaburra/)

GitHub Pages에서 `main` 브랜치의 `/docs` 폴더를 배포합니다. HTML, CSS, JavaScript만 사용하며 빌드 도구가 필요 없습니다.

## 수정과 확인

- `docs/index.html`에서 제품 정보, 활용 예시, 데모 예문을 관리하고 `docs/style.css`에서 디자인을 수정합니다.
- `docs/site.js`는 갤러리, 데모, 앱 화면 전환을 처리합니다. 데모는 가상 회의를 사용하며 기기에 한국어 음성이 없는 경우 자막으로 표시합니다.
- 로컬 확인은 저장소에서 `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` 실행 후 [미리보기](http://127.0.0.1:8000/)를 엽니다.
- 공개 배포 주소가 확정되면 FAQ의 다운로드 문구와 상단 버튼을 갱신하세요. 공개 저장소에 앱의 비공개 코드나 실제 녹음 파일을 넣지 마세요.

## 개인 도메인 연결

1. 도메인을 등록하고 GitHub 개인 계정의 **Settings → Pages → Add a domain**에서 DNS TXT로 소유권을 확인합니다.
2. [저장소 Pages 설정](https://github.com/tomcatguru/Kookaburra/settings/pages)의 **Custom domain**에 원하는 호스트 이름을 저장합니다. 브랜치 배포에서는 GitHub가 배포 폴더에 CNAME 파일을 만듭니다. 다음 수정 전에 로컬 저장소에도 해당 커밋을 반영합니다.
3. DNS 관리 화면에서 www를 사용하면 CNAME 대상을 `tomcatguru.github.io`로 지정합니다. 경로와 저장소 이름은 입력하지 않습니다. 최상위 도메인은 [GitHub의 최신 DNS 설정 안내](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)에 따라 A 또는 ALIAS를 연결합니다.
4. DNS 확인과 인증서 발급 후 **Enforce HTTPS**를 켭니다. 기존 주소와 새 주소에서 이미지, 데모, HTTPS 동작을 확인합니다.
5. 일반 링크와 자산은 상대경로라 그대로 작동합니다. 공유 미리보기용 `og:image`는 새 도메인의 `https://www.example.com/assets/sound.jpg` 형식으로 갱신하고 이 문서와 저장소의 홈페이지 링크도 바꿉니다.
