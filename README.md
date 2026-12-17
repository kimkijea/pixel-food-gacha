# 오늘 뭐 먹지? 도트 캡슐 뽑기

한식·일식·양식·중식·분식·아시안 중 테마를 뽑고, 세부 메뉴까지 뽑는 도트(픽셀아트) 뽑기 게임입니다.
정적 사이트(HTML/JS)라서 빌드 없이 `index.html`만 열면 동작합니다.

- 도감(localStorage), 등급(N/R/SR/SSR), 효과음
- Supabase 연결 시 "다 같이 많이 뽑은 메뉴" 집계 표시 (`config.js`에 URL/anon key 입력, 스키마는 `supabase/migrations`)

## 근처 맛집 찾기 (Google Places + Routes)

메뉴를 뽑은 뒤 **📍 근처 맛집 찾기**를 누르면 선택하거나 입력한 동네(역 이름 등) 기준으로 맛집 5곳을 추천합니다.
도보·대중교통·자전거·씽씽이·자차별 이동시간, 별점·리뷰, 주차 여부와 편의 정보를 보여줍니다.

- 서버 함수: `api/places.js`(맛집 검색), `api/route.js`(경로 시간). API 키는 서버에서만 사용하고 브라우저에는 노출되지 않습니다.
- `GOOGLE_MAPS_API_KEY` 환경변수가 없으면 **샘플 데이터**로 동작합니다(화면에 안내 문구 표시).
- 키 설정: Google Cloud에서 프로젝트를 만들고 **Places API (New)** 와 **Routes API** 를 사용 설정한 뒤 API 키를 발급합니다.
  Vercel → Project → Settings → Environment Variables 에 `GOOGLE_MAPS_API_KEY` 로 등록하고 재배포합니다. 키에는 API 제한(위 두 API만)과 예산 알림을 걸어 두세요.
- 한계: 구글은 한국에서 자차 길찾기를 지원하지 않아 자차는 거리 기반 추정값입니다. 씽씽이는 경로 API가 없어 항상 추정값입니다. 메뉴판은 API에 없어 구글 지도 링크로 연결합니다.
