# [무제] — 도서관 추리게임
PC/모바일에서 작동하는 정적 웹게임 개발판. 서버/DB/외부 결제 없이 브라우저 localStorage에 저장됩니다.

## 실행
index.html을 열거나 정적 웹 서버로 제공합니다. 예: `python -m http.server 8000`.
본편은 집필 중입니다. 타이틀에서 **기능 시험판**을 선택해 검색, 단서, 잠금, 암호, 명부, 엔딩, 개인 서가까지 검증할 수 있습니다. 시험판은 별도의 저장 슬롯을 사용합니다.

## 스토리 작성
`story.js`의 main 데이터에 도서를 추가합니다.
- books: id, 정확한 title, pages(문장 객체의 배열), requires(선행 도서 ID), password(선택), people(인물 ID).
- 각 문장: text. 단서는 고유 clue ID를 추가. highlight:true는 열람 즉시 자동 저장, false는 직접 누르면 저장.
- visitors: 001~016 ID, answer(name/job/status/cause), bookIds(개인 서가 순서), ending.
- protagonist: 정답 인물 ID. 실제 엔딩 텍스트는 각 인물의 ending에 작성.
- 모든 기록과 정답을 작성한 후 ready:true로 변경.
- 검색은 제목 전체 일치(양끝 공백 제거, NFC 정규화); 대소문자/부분 일치 없음.
- 공개 저장소/정적 사이트에서는 소스의 모든 스토리/정답을 볼 수 있으므로 공개 전에 유의하세요.
- 실제 스토리와 인물의 사적인 세부 설정은 아직 입력하지 않았습니다.

## 배포
GitHub Pages에서 Settings > Pages > Deploy from a branch > main / (root)를 사용하면 정적 사이트로 호스팅할 수 있습니다. 실제 배포 설정은 별도 확인합니다.
