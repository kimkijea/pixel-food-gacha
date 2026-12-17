# 오늘 뭐 먹지? 도트 캡슐 뽑기

한식·일식·양식·중식·분식·아시안 중 테마를 뽑고, 세부 메뉴까지 뽑는 도트(픽셀아트) 뽑기 게임입니다.
정적 사이트(HTML/JS)라서 빌드 없이 `index.html`만 열면 동작합니다.

- 도감(localStorage), 등급(N/R/SR/SSR), 효과음
- Supabase 연결 시 "다 같이 많이 뽑은 메뉴" 집계 표시 (`config.js`에 URL/anon key 입력, 스키마는 `supabase/migrations`)
