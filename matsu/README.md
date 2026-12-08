# 맞수 (matsu.iux.kr)

동네 1:1 스포츠 상대 찾기. 로그인 없이 둘러보고, 신청·채팅할 때만 로그인한다.

- 주소: https://app.iux.kr/matsu/ (iux-app과 같이 배포)
- `matsu.iux.kr`: `vercel.json`의 host 재작성으로 이 폴더를 보여 준다. Vercel의 iux-app 프로젝트에 도메인만 추가하면 열린다
- 구조: `index.html` + `style.css` + `app.js`, 빌드 없음. Supabase JS·Lucide·Pretendard는 CDN
- 데이터: Supabase `iux-cloud`의 `public.ms_players`, `ms_requests`, `ms_messages`
  - 선수 목록은 누구나 읽기, 본인 프로필만 쓰기
  - 신청·메시지는 당사자만 읽고 쓰기 (`ms_is_party`)
  - `is_sample=true`는 둘러보기용 예시 선수
- 즐겨찾기는 로그인 없이 기기 저장(localStorage `matsu_favs`)
- 로그인: 카카오·Google·이메일 링크. Supabase 인증 설정의 허용 주소에 `https://app.iux.kr/matsu/**`, `https://matsu.iux.kr/**`가 있어야 돌아온다
- 옛 matsu.kr: Netlify에 올린 Expo 앱(원본 코드 없음), 옛 Supabase `matsu` 프로젝트는 일시정지

## 화면 (주소 뒤 #)
`/` 첫 화면 · `/browse` 둘러보기 · `/player/:id` 프로필 · `/favorites` 즐겨찾기 · `/request/:id` 신청(로그인) · `/matches` 내 매칭 · `/chat/:id` 채팅 · `/me` 내 정보
