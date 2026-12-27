# IUX 전체 프로젝트 목록

저장소를 새로 받아 이어서 작업할 때 보는 지도입니다. 각 저장소의 `CLAUDE.md`(작업 안내서)에 결정사항·코드 지도·수정 방법이 있습니다.
(2026-11-07 기준)

| 서비스 | 저장소 | 주소 | 형태 | 비고 |
|---|---|---|---|---|
| 손금왕 Handgold | [iux-handgold](https://github.com/handgoldking1234/iux-handgold) | hand.iux.kr | 단일 HTML, AI 없음 | 해석 규칙 `docs/rules.md` |
| IUX Work (앱 허브) | [iux-app](https://github.com/handgoldking1234/iux-app) | app.iux.kr | 단일 HTML | 이 목록이 있는 곳 |
| 민왕게임월드 | [game](https://github.com/handgoldking1234/game) | game.iux.kr | 원페이지 + 게임 HTML, Supabase 통계·대전 | `wip/*` 브랜치 작업 중 |
| IUX.STUDIO / IUX Cloud | [iux-studio](https://github.com/handgoldking1234/iux-studio) | studio.iux.kr | 정적 + Supabase(iux-cloud) | 공용 백엔드. `iux-art-app` 브랜치 미병합 |
| IUX ART | [iux-art](https://github.com/handgoldking1234/iux-art) | art.iux.kr | main 정적 / `nextjs` 브랜치 실서비스 | 작가 사이트 /eunseo /dalhae /opal |
| 내일 (naeilo) | [todo](https://github.com/handgoldking1234/todo) | naeilo.iux.kr | 단일 HTML | 아이·보호자 할 일 앱 |
| 나어때? | [meet](https://github.com/handgoldking1234/meet) | meet.iux.kr | HTML + JS, Supabase iux-cloud(meet_), 카카오 로그인 | 단체미팅 쌍방 매칭 앱 (실제 동작, PASS 인증은 미연동) |
| 바로웹툰 | [iux-webtoon](https://github.com/handgoldking1234/iux-webtoon) | toon.iux.kr | main 단일 HTML / `dev` Next.js | |
| 시놉 | [iux-synop](https://github.com/handgoldking1234/iux-synop) | synop.iux.kr | 단일 HTML | 정본. `synop`은 예전 사본 |
| 교정왕 | [iux-ediking](https://github.com/handgoldking1234/iux-ediking) | ediking.iux.kr | 퍼블리싱 시안 | |
| IUX OCR | [iux-ocr](https://github.com/handgoldking1234/iux-ocr) | ocr.iux.kr | Python 설치형 + 웹 | exe는 Actions가 빌드 |
| ScanQC Web | [iux-qc](https://github.com/handgoldking1234/iux-qc) | qc.iux.kr | 정적 + Supabase | |
| IUX Photo / Illust | [iux-photo](https://github.com/handgoldking1234/iux-photo) | photo.iux.kr | `src/` → 빌드 → 단일 HTML | |
| 하루공부 | [iux-haru](https://github.com/handgoldking1234/iux-haru) | haru.iux.kr | 프로토타입 + Next.js(`web/`) | 문서 `docs/01~09` |
| 우리 가계도 | [iux-son](https://github.com/handgoldking1234/iux-son) | son.iux.kr | 단일 HTML + Supabase | 공개 편집, 검색 차단 |
| AI톡톡 | [iux-aitalk](https://github.com/handgoldking1234/iux-aitalk) | aitalk.iux.kr | 묶음(번들) HTML | 원본 소스 별도 필요 |
| 북이랑 | [bookirang](https://github.com/handgoldking1234/bookirang) | book.iux.kr | 단일 HTML(빌드) + Vercel 함수(Claude) | 초등 영어 북토킹, `booktalk/` 모듈 분리 |
| 세이프샷 | [kps](https://github.com/handgoldking1234/kps) | kps.iux.kr | 정적 시안(모바일 12화면 + 관리자) | 한전KPS AI 아이디어 공모전 출품 |
| 비즈이음 | [bizeum](https://github.com/handgoldking1234/bizeum) | bizeum.iux.kr | 단일 HTML 클릭 시안 | 2026 국가시범도시 AI 공모전 출품 |
| 남도 손주 | [sonju](https://github.com/handgoldking1234/sonju) | sonju.iux.kr | 단일 HTML(`public/`) | 전남대 지역사회 아이디어 경진대회 출품 |
| 맞수 | [iux-app/matsu](https://github.com/handgoldking1234/iux-app/tree/main/matsu) | app.iux.kr/matsu (matsu.iux.kr 연결 예정) | 단일 HTML + Supabase(iux-cloud `ms_*`) | 1:1 스포츠 상대 매칭, 로그인 없이 둘러보기. 옛 matsu.kr(Netlify·Expo)은 원본 코드 없음 |
| 매일공모 | [daily](https://github.com/handgoldking1234/daily) | gongmo.iux.kr | Python 수집 + 정적 페이지(`public/`) | 공모전 매일 알림 |
| festa | [festa](https://github.com/handgoldking1234/festa) | festa.iux.kr | Python 수집(GitHub Actions) + 정적 페이지(`public/`) + Supabase(iux-cloud `fs_*`) | 전국 축제·행사 정보와 입찰·모집 공고(/notice), 리뷰는 로그인 후 작성 |
| 네아니요 | [neaniyo](https://github.com/handgoldking1234/neaniyo) | neaniyo.iux.kr | 단일 HTML | 연예·이슈 투표, 임베드 카드 |
| 바로오피스 | [office](https://github.com/handgoldking1234/office) | office.iux.kr | 단일 HTML + PWA | 브라우저 안에서만 파일 처리 |
| 장표 스튜디오 | [ppt](https://github.com/handgoldking1234/ppt) | ppt.iux.kr | 단일 HTML | AI는 Claude 아티팩트 안에서만 동작 |
| KoreaTalk | [ktalk](https://github.com/handgoldking1234/ktalk) | ktalk-eta.vercel.app | Flutter + Supabase | Phase 1~12 |
| Seoulmate | [seoulmate](https://github.com/handgoldking1234/seoulmate) | seoulmate.iux.kr | Claude Design 시안 | KoreaTalk 화면 |
| Twinsy | [twinsy](https://github.com/handgoldking1234/twinsy) | iux-twinsy.vercel.app | React(Vite+TS) + Supabase | `DESIGN.md` |
| GlobalTrade | [iux-trade](https://github.com/handgoldking1234/iux-trade) | iux-trade.vercel.app | 퍼블리싱 시안 | |
| IUX ERP | [iux-erp](https://github.com/handgoldking1234/iux-erp) | iux-erp.vercel.app | Claude Design 시안 | |
| 빅트리소프트 리뉴얼 | [bts](https://github.com/handgoldking1234/bts) | — | 퍼블리싱 시안 | studio samples에도 사본 |
| (보관) 시놉 사본 | [synop](https://github.com/handgoldking1234/synop) | — | — | iux-synop과 동일 |
| (보관) 손금왕 옛 이름 | iux-hangold | — | — | iux-handgold로 이전 |

이 표에 없는 오래된 저장소(meta, cloud-AML, MetaMathV3Pub)는 정리 대상에서 뺐습니다.

## 공용 자원
- **도메인:** 가비아 `iux.kr`. 서브도메인은 `*` CNAME → Vercel, 각 Vercel 프로젝트에 `<이름>.iux.kr` 추가
- **Supabase:** `iux-cloud`(studio) 프로젝트를 IUX ART·가계도·게임 대전이 함께 씀 — 스키마를 바꿀 때 다른 서비스 영향 확인
- **메일:** help@ / hello@ (공통), art@ (IUX ART 영업)
