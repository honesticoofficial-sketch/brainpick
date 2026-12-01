# PROJECT_MEMORY.md — 브레인픽 (BrainPick) 인수인계 수첩

> 이 문서는 컴퓨터 초기화 또는 새 대화 세션에서도 작업을 끊김 없이 이어가기 위한 인수인계 기록입니다.  
> **절대 주의:** 공개 저장소이므로 GitHub 토큰이나 비밀번호 등 민감한 키는 이 파일에 적지 마세요.

---

## 1. 프로젝트 개요
- **서비스명**: 브레인픽 (BrainPick)
- **목적**: 지락실(jiraksil.com) 스타일의 미니 테스트·두뇌·성향 게임 무한 확장 플랫폼
- **사용자 성향**: 코딩 지식이 없는 비개발자 사장님. **항상 친절하고 쉬운 한국어**로 대화해야 함.
- **GitHub 저장소**: `https://github.com/honesticoofficial-sketch/brainpick` (branch: `main`)
- **배포 주소 (Vercel)**: `https://brainpick-six.vercel.app`
- **기존 프로젝트와의 관계**: `phone-price`(시세관리 시스템)와는 **완전히 별개**의 프로젝트이며, 절대 서로 영향을 주면 안 됨.

---

## 2. 아키텍처 & 핵심 파일
- **프레임워크**: Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4
- **중앙 테스트 목록**: `src/data/tests.ts`
  - 카테고리: `'brain'` (두뇌·기억력), `'sense'` (감각·반응속도), `'personality'` (소비·성향 진단)
- **개별 테스트 라우트**: `src/app/test/[slug]/page.tsx`
  - `gameComponents` / `seoComponents` 레지스트리에 동적 등록 (`ssr: false`는 Server Component에서 불가하므로 직접 import 사용)
  - Next.js 16 `Cache Components` 환경에서 정적 프리렌더링 시 `new Date()` 직접 호출 금지 (`Footer.tsx`, `privacy/page.tsx`는 고정 텍스트 사용 중)
- **결과 카드**: `src/components/ResultCard.tsx`
  - `html-to-image` (`toPng`, `pixelRatio: 3`)로 9:16 인스타 스토리 카드 저장
  - 스레드·카톡 공유 문구 복사 (`navigator.clipboard` + 인앱 브라우저 fallback `execCommand`)
- **애드센스 필수 페이지**: `/about`, `/contact`, `/privacy` (푸터에 상시 노출)

---

## 3. 작업 챕터 기록

### Chapter 33 — '마지막 주파수' 2.5D 목탄화 디오라마 · OffscreenCanvas 해칭 · multiply 볼류메트릭 조명 · 가구 파쇄 & 작업 게이지 리뉴얼 (2026-12-01)
- `src/tests/last-frequency/CharcoalCanvas.tsx`: 2.5D 원근 방 구조(뒷벽·사선 옆벽·목재 마루/체크 타일 바닥), `#000000` 칠흑 프레임·지붕 서까래, `#6b7a89` 회푸른 안개 하늘·앙상한 나뭇가지·폐허 스카이라인, `OffscreenCanvas` 절차적 목탄 크로스해칭 패턴 엔진, `globalCompositeOperation = 'multiply'` 다중 레이어 조명(사선 God Ray·모닥불 `#ff9d42`·창문 보수 시 실시간 차단), 디테일 가구/기울어진 액자/흰 천 테이블, 7.5등신 도끼질·달리기·연속 대각선 계단 오르내림 애니메이션(순간이동 완전 제거) 구현
- `src/tests/last-frequency/types.ts`, `gameData.ts`, `LastFrequencyGame.tsx`: `ShelterFurnitureNode` 집 안 가구 파쇄 시스템(장롱/책장/테이블/선반), 모든 은신처 작업·파쇄·야간 수색에 실시간 `ActiveWorkState` 진행 게이지 및 중단 기능, D-pad 부드러운 계단 이동 연동
- `npx eslint src/tests/last-frequency --max-warnings=0` 및 `npm run build` (18/18 페이지) 통과 확인 완료

### Chapter 32 — '마지막 주파수' 목탄화 입체 의복 캐릭터 & 계단 자동 보행 모션 업그레이드 (2026-12-01)
- `src/tests/last-frequency/CharcoalCanvas.tsx` & `src/components/GamePreview.tsx`: 단순 선형 졸라맨 실루엣 제거 후 테이퍼드 의복/부츠 폴리곤(`drawTaperedSegment`), 코·턱·헤어/모자 측면 프로필, 코트 자락 흔들림·배낭·곰인형·쇠파이프·중상 엄마 침대 담요 주름이 포함된 목탄화 캐릭터(`drawCharcoalCharacter`) 구현 및 클릭 지점/타층 계단 자동 보행 애니메이션 적용
- `npx eslint src/tests/last-frequency/CharcoalCanvas.tsx src/components/GamePreview.tsx --max-warnings=0` 및 `npm run build` (18/18 페이지) 통과 확인 완료

### Chapter 31 — 10호 게임 '마지막 주파수(last-frequency)' 장기 생존 전략 웹게임 구축 (2026-12-01)
- `src/data/tests.ts`, `src/components/TestIcon.tsx`, `src/components/GamePreview.tsx`, `src/app/test/[slug]/page.tsx`: `last-frequency` 등록 (`personality`, `radio`, `isNew: true`), `isWideGame` 와이드 레이아웃 확장 및 목탄화 단면도+모닥불+7.5등신 실루엣 16:10 미리보기 추가
- `src/tests/last-frequency/types.ts` & `saveService.ts`: 단일 `GameState` JSON 구조 및 DB 교체형 `saveGameData` / `loadGameData` · 영구 엔딩 도감 저장 모듈 구축
- `src/tests/last-frequency/soundManager.ts`: 외부 음원 없는 Web Audio API 실시간 합성(라디오 백색소음·공명, 헬기, 문 노크, 빗소리, 모닥불, 발소리, 망치질, 심장박동, 프롤로그 사이렌/폭발/두절) 및 음소거/볼륨 제어
- `src/tests/last-frequency/CharcoalCanvas.tsx`: HTML5 Canvas 기반 목탄화 2D 단면도(은신처 3종·수색지 5종), `#ff9d42` 국소 조명 및 7~7.5등신 관절 애니메이션 실루엣(아빠·엄마·중학생·5살 딸·중상 엄마·약탈자·생존자·변이체) + 림 라이트 + 키보드/클릭/모바일 D-pad 조작 구현
- `src/tests/last-frequency/gameData.ts`, `gameEngine.ts`, `PrologueSequence.tsx`, `RadioDialModal.tsx`, `LastFrequencyGame.tsx`, `SEOContent.tsx`: 프롤로그 → 주인공 3인 → 은신처 3종 → 낮/일일정산/밤준비/수색/수색정산 단계별 화면 전환, 88.5~108.0MHz 주파수 다이얼(랜덤 단서·미끼), 창문 빛누출·발전기·함정·4대 위협·돌발 이벤트(창문 틈 엿보기), 5종 클리어 멀티 엔딩 + 6종 사망 엔딩 및 도감·SEO 가이드 완성
- `npx eslint src/tests/last-frequency src/data/tests.ts src/components/TestIcon.tsx src/components/GamePreview.tsx "src/app/test/[slug]/page.tsx" --max-warnings=0`, `npm run build` (18/18 페이지), `/test/last-frequency` 실서버 200 OK 검증 완료

### Chapter 30 — '숫자 야구' 5자리(어려움) & 해커 모드(0~9·A~F) 추가 (2026-12-01)
- `src/tests/number-baseball/baseballEngine.ts`: `BaseballDifficulty = '3' | '4' | '5' | 'hex'` 구조 확장 (`5`는 5자리·12회, `hex`는 `0~9`+`A~F` 16기호 4자리·13회), 난이도별 데일리 시드·`localStorage`(`brainpick_baseball_daily_v2`)·고난이도 두뇌 등급 임계값 보정
- `src/tests/number-baseball/NumberBaseballGame.tsx` & `SEOContent.tsx`: 4단 난이도 선택 바, 5자리 모바일 무넘침 슬롯/칩 크기 대응, 해커 모드 `A~F` 전용 키패드 행 + 16칸(`grid-cols-8`) 추리 메모 바 + 물리 키보드 `A~F` 입력 지원 및 SEO 가이드 경우의 수 표 보강
- 4종 난이도 엔진 검증, `npx eslint src/tests/number-baseball --max-warnings=0`, `npm run build` (17/17 페이지) 통과 확인 완료

### Chapter 29 — '숫자 야구' 고품질 3D 야구공·메이플 배트 일러스트(`BaseballArtwork.tsx`) 교체 (2026-12-01)
- `src/tests/number-baseball/BaseballArtwork.tsx` 신설: 구형 3D 광택·음영과 가죽 패널 솔기 홈, 베지어 접선 기반 정밀 V형 쉐브론 겹실밥을 계산해 그리는 `ProBaseballSVG`, 원통형 나무 배트 그라데이션·나뭇결·블랙 그립 테이프·교차 엠블럼(`ProBatAndBallSVG`, `ProSingleBatSVG`) 구현
- `src/components/GamePreview.tsx` & `src/tests/number-baseball/NumberBaseballGame.tsx`: 기존 단순 도형 일러스트 제거 및 `BaseballArtwork.tsx` 전면 적용
- `npx eslint src/tests/number-baseball src/components/GamePreview.tsx --max-warnings=0` 및 `npm run build` (17/17 페이지) 통과 확인 완료

### Chapter 28 — '숫자 야구' 밝은 주간 야구장 잔디 컬러 테마 적용 (2026-12-01)
- `src/components/GamePreview.tsx` & `src/tests/number-baseball/NumberBaseballGame.tsx`: 사이버틱한 다크 네이비·네온 발광 색상을 제거하고, 주간 야구장 하늘(`sky-500`) + 잔디 그린(`#166534`~`#14532D`) + 내야 흙·파울라인 + 화이트 숫자 카드 조합의 산뜻한 스포츠 톤으로 전면 교체
- `npx eslint src/tests/number-baseball src/components/GamePreview.tsx --max-warnings=0` 및 `npm run build` (17/17 페이지) 통과 확인 완료

### Chapter 27 — '숫자 야구' 미리보기 야구공·배트 SVG & 전광판 UI/입체 키패드 고도화 (2026-12-01)
- `src/components/GamePreview.tsx`: `number-baseball` 16:10 썸네일을 야구장 서치라이트·다이아몬드 라인 + 스윙 배트 SVG + 실밥 야구공 SVG + LED BSO 전광판 스타일로 전면 업그레이드
- `src/tests/number-baseball/NumberBaseballGame.tsx`: 상단부를 다크 네이비 스타디움 전광판 UI(`BaseballEmblemSVG`, `BaseballSVG`, LED 입력 슬롯, 실시간 S/B/O LED 카운트 램프, 이닝 진행 트랙, 실시간 중계 콜아웃)로 고도화하고, 투구 기록과 추리 메모(`제외`/`후보`) 연동 강조, `border-b-[3px]` 입체 3D 숫자 키패드, 홈런 엠블럼 결과 모달 적용 (시스템 이모지 미사용 규칙 준수)
- `npx eslint src/tests/number-baseball src/components/GamePreview.tsx --max-warnings=0` 및 `npm run build` (17/17 페이지) 통과 확인 완료

### Chapter 26 — 9호 게임 '숫자 야구(number-baseball)' 추가 (2026-12-01)
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`, `src/components/TestIcon.tsx`: `number-baseball` 등록 (`brain`, `hash` 아이콘, `isNew: true`), 메인 허브 카드 16:10 미리보기 및 `/test/number-baseball` 라우트 연결
- `src/tests/number-baseball/baseballEngine.ts`: `YYYY-MM-DD` 결정론적 시드 기반 오늘의 암호(3·4자리 각각 생성) 및 무한 모드 랜덤 생성, S/B/OUT 판정, `localStorage`(`brainpick_baseball_daily_v1`) 데일리 클리어/시도 횟수 저장, 두뇌 등급(1~3회 `천재 해커`·4~6회 `예리한 명탐정`·7회+ `끈기의 승부사`) 및 정답 비공개 `🟢🟡⚪` 공유 문자열 생성 구현
- `src/tests/number-baseball/NumberBaseballGame.tsx`: 모바일 우선 반응형 단일 화면 레이아웃, 모드/난이도 전환(3자리 쉬움 9회 / 4자리 보통 10회), `?` 규칙 안내 모달, 상단 입력 슬롯, `[회차 | 입력 숫자 | 판정 결과]` 자동 스크롤 리스트, 0~9 추리 메모 바(제외 취소선/후보 하이라이트), OS 키보드 미노출 전용 숫자 키패드(중복 입력 방지 비활성화 + 데스크톱 키보드 단축키), 결과 모달(정답 공개·시도·시간·등급·공유 토스트 `"복사되었습니다"`·다시 하기) 구현 (UI 전체 `lucide-react` SVG 아이콘 준수)
- `src/tests/number-baseball/SEOContent.tsx`: 숫자 야구 규칙·S/B/OUT 예시·등급표·실전 공략 SEO 가이드(1,200자+) 작성
- `npx eslint src/tests/number-baseball src/data/tests.ts src/components/TestIcon.tsx src/components/GamePreview.tsx "src/app/test/[slug]/page.tsx" --max-warnings=0`, `npm run build` (17/17 페이지), 엔진 로직 검증 및 실서버 200 OK 확인 완료

### Chapter 25 — '해적으로 살아남기' 50종 본문 4선택지 복선 연결·역사 노트 75자 압축·위기 보정 툴팁·휴식/후퇴 스탯 일관성 (2026-12-01)
- `eaEvents.json`(15종), `worldEvents.json`(25종), `bossEvents.json`(10종): 전체 50종 `description`을 각 4개 선택지(직접 돌파·거래/매각·뇌물/협상·정비/후퇴)의 복선이 담긴 3~4문장으로 전면 리라이팅, 전체 `historyNote` 공백 포함 75자 이내(`maxHist: 75`) 1~2문장으로 압축, 단순 휴식·보급·정비·후퇴·회피·탈출 선택지의 `great_success`/`success` `gold` 증가분을 `0`으로 교정해 `hp`/`hull`/`loyalty` 보상과 텍스트 일치화
- `PirateSurvivalGame.tsx`: 턴 누적 패널티 0%일 때 배지 숨김, `turn >= 3` 시 `해역 위기 보정 -X%` 배지 및 호버/터치(`showThreatTooltip`) 안내 툴팁(`"항해 턴이 누적되어 적의 경계가 삼엄해졌습니다 (성공률 보정)"`) 구현
- `npx eslint src/tests/pirate-survival "src/app/test/[slug]/page.tsx" --max-warnings=0` 및 `npm run build` (16/16 페이지) 통과 확인

### Chapter 24 — '해적으로 살아남기' 일체형 시작 히어로·700~850px 무잘림 레이아웃·단판 로그라이크 미션·주점 선실 아트·회상 앨범 모달 (2026-12-01)
- `PirateSurvivalGame.tsx` & `PirateSceneSVG.tsx`: `idle` 시작 화면 단일 `#0B1120 border-slate-800 rounded-2xl` 다크 히어로 컨테이너 통합(`grid-cols-12 items-stretch`, `noFrame` + 우측 경계 그라데이션 페이드, 영구 계승 문구 제거), `playing` 화면 `lg:h-[calc(100dvh-72px)] lg:max-h-[820px] lg:min-h-[560px]` 비전체화면 대응(`flex-1 min-h-[160px]` 가변 장면·컴팩트 정비 패널), `tavern` 실내 씬 오크나무 판벽·오크통·흔들리는 랜턴·창밖 밤바다·보물지도/단검/촛불/거품 럼주 소품 전면 리뉴얼
- `pirateData.ts`, `AchievementEncyclopediaModal.tsx`, `eaEvents.json`, `worldEvents.json`, `bossEvents.json`: 영구 계승 완전 제거(`generateInitialSetup()` 무인자 공정 초기화) 및 10종 단판 즉시 보상 미션(`first_miracle`, `gambler_comeback` 포함) 정비, `낮음`/`보통` 안전 선택지 117건 `instant_death: null` 처리(`hasInstantDeath`는 고위험 83건 전용), `ChoiceRequirement.consume` 및 지불/뇌물 선택지 `gold <= 0` 최종 보정
- `VoyageReplayModal.tsx` 신설 & 엔딩 화면 연동: 매 턴 `VoyageLogEntry` 스냅샷 기록 및 승리/사망 엔딩 화면 `[지난 항해 회상하기 (총 N턴)]` 버튼 · 턴별 `<PirateSceneSVG />` 회상 모달 구현
- `npx eslint src/tests/pirate-survival "src/app/test/[slug]/page.tsx" --max-warnings=0` 및 `npm run build` (16/16 정적/부분 프리렌더 페이지) 통과 완료

### Chapter 23 — '해적으로 살아남기' PC 좌우 분할·장면 일러스트 3단 레이어·50종 역사 노트·뇌물 로직 교정 (2026-12-01)
- `src/app/test/[slug]/page.tsx` & `PirateSurvivalGame.tsx`: `pirate-survival` 전용 `max-w-7xl` 와이드 래퍼, PC `100dvh` 좌우 2단 그리드(7:5) 및 모바일 `h-[23dvh]` + 접이식 1줄 정비 드로어 구성, `#111827`/`#1E293B` + `#F1F5F9` 가독성 팔레트 및 `'Pretendard', 'Noto Sans KR'` 적용
- `PirateSceneSVG.tsx`: 3단 레이어(빛내림·갈매기·절벽·소용돌이·포격 물기둥·보물섬 야자수·달빛 창문 주점·옥새 왕실 칙서·전투 시 우측 상대 전함 SVG 오버레이) 구현
- `eaEvents.json`, `worldEvents.json`, `bossEvents.json`: 50종 전체 `historyNote` 연도·실존 인물·역사적 결과 중심 2~3문장 전면 보강 및 뇌물·지불형 선택지 성공 시 은화 증가 버그 22건 전수 수정

### Chapter 22 — '해적으로 살아남기' 보스 밸런스·히든 미션 10종·21종 업적 도감·4대 엔딩·선택지 잠금 (2026-12-01)
- `pirateData.ts` & `PirateSceneSVG.tsx`: `canBossAppear`(`turn >= 12 && (shipLevel >= 12 || weaponLevel >= 6)`, 25% 확률, 4턴 쿨타임) 도입, 보스 조우 시 핏빛 폭풍·번개 + 우측 보스 기함 `<ShipIllustration />` 오버레이 추가; `HIDDEN_MISSIONS`(10종), `CLEAR_ENDINGS`(4종), `DEATH_RECORDS`(7종), `ChoiceRequirement` 및 `checkChoiceRequirement`, `localStorage` 영구 저장 유틸 구현
- `AchievementEncyclopediaModal.tsx` & `PirateSurvivalGame.tsx`: 21종 전체 수집률 프로그레스 바 + 3탭(미션 10 · 클리어 4 · 사망 7 미니 SVG) 도감 모달 신설, 3.5초 상단 히든 미션 황금 알림 배지, `단명왕`·`해적왕의 자격` 다음 회차 영구 보너스 적용, 상단 `[은퇴 및 왕좌 선언]` 황금 버튼 및 조건 미달 선택지 잠금 배지(`Lock`) 반영

### Chapter 21 — '해적으로 살아남기' 수면 밀착·출신별호 연동·50종 4선택지·스탯 미리보기 UI (2026-12-01)
- `PirateSceneSVG.tsx` & `ShipIllustration.tsx`: 2중 Canvas(`bgCanvasRef`/`fgCanvasRef`) + `WATER_SURFACE_Y` 기반 홀수선 동기화(`translate(-50%, -81%)`), 반투명 `foregroundWave`로 선체 하단 ~15% 겹침 연출 및 수면 포말 타원 라인 추가(`inScene` 시 정적 그림자 제거)
- `pirateData.ts` & `PirateSurvivalGame.tsx`: 12종 `PIRATE_BACKGROUNDS` 각각 전용 `epithets` 5개씩 매핑 및 `generatePirateName(regionId, background)` 스토리 연동, 이름 카드 `bg-[#0B1120] border-amber-500/50` 단색 고대비 개선, `getChoiceStatPreview(choice)` 자동 추출 유틸 구현 및 컴팩트 선택지 버튼 하단 `[위험도 배지]` + 성공(에메랄드)/위기(코랄) 미리보기 태그 배치
- `eaEvents.json`(15종)·`worldEvents.json`(25종)·`bossEvents.json`(10종): 전체 50개 이벤트를 4전략(강습·전술·협상·신중) 4선택지(총 200선택지, 각 4단계 결과 완비)로 확장 및 스키마 검증 완료

### Chapter 20 — '해적으로 살아남기' 해적 이름 생성기·20종 함선/10종 무기 개별 SVG·7종 사망 일러스트 업그레이드 (2026-12-01)
- `pirateData.ts`: `PIRATE_EPITHETS`(36종) + `REGION_BASE_NAMES`(6대 해역/시대별 본명) 기반 `generatePirateName(regionId)` 구현, `getDeathSceneType(deathReason, lastSceneType)` 7종 사망 씬(`tavern_gunfight`, `mutiny_betrayal`, `execution_gallows`, `explosion_fire`, `disease_starvation`, `poison_trap`, `sinking_wreck`) 및 육지 사망 여부(`isLandDeath`, `locationBadge`) 추가, `WEAPON_UPGRADES` Lv.6~10 명칭 정밀 보완
- `ShipIllustration.tsx` & `WeaponIllustration.tsx`: `Lv.1~20` 함선 20종(뗏목·보트·어선·슬루프·정크·스쿠너·초계선·브리간틴·판옥선·카라벨·프리깃·대정크·거북선·갤리온·전열함·동인도상전함·74문황금기함·아르마다기함·100문해왕함·유령전열함) 및 `Lv.1~10` 무기 10종 완전 개별 고디테일 SVG 컴포넌트 신설(`useId()`로 SVG `<defs>` ID 충돌 방지)
- `PirateSceneSVG.tsx` & `PirateSurvivalGame.tsx`: Canvas 바다·파티클 배경 + `<ShipIllustration />` 60fps 파도 흔들림 오버레이 통합, 7종 사망 씬 전용 배경(주점 총격·선상 반란·공개 처형·화약 폭발·기아/전염병·독살 연회·심해 침몰) 구현 및 육지 사망 시 함선 배지 숨김/장소 배지 표시, `[장비 및 함선 육성]` 함선·무기 프리뷰 + 레벨업 광채 애니메이션, 출항/상단바/묘비명/복사에 해적 이름 반영 및 0년 항해 시 `N턴 만에 단명` 표시
- `npx eslint src/tests/pirate-survival` 및 `npm run build` (16개 페이지) 통과 확인 완료

### Chapter 19 — '해적으로 살아남기' 보스급 역사 해전 10종 추가 (2026-12-01)
- `src/tests/pirate-survival/bossEvents.json`: 스페인 무적함대, 노량 해전, 간즈이사와이, 영국 1급 전열함, 란타우 봉쇄전, 레판토 해전, 비고만 대보물선단, 질란디아 해전, 메이너드 토벌대, 마닐라 갤리온 코바동가 총 10종 추가 (총 50개 이벤트)
- `pirateData.ts`: `turn >= 8 || shipLevel >= 12` 시 보스 풀 합류, `combatPower = (shipLevel * 2.2) + (weaponLevel * 2.5)` 확률 가산식 및 저레벨 보스 조우 시 즉사 확률 가중 적용
- `PirateSceneSVG.tsx` & `PirateSurvivalGame.tsx`: 보스 전용 붉은 금빛 테두리 + `[대함대 보스 조우 · 최고 위험 경보]` 배지, 캔버스 다중 적 전함 실루엣·짙은 포연 파티클 연출 추가
- 10종 보스 JSON 검증, `npx eslint` (0 errors, 0 warnings) 및 `npm run build` (16개 정적 페이지) 통과 확인 완료

### Chapter 18 — '해적으로 살아남기' 20단계 함선·10단계 무기·6종 사망 일러스트 업그레이드 (2026-12-01)
- `pirateData.ts`: 잘림 없는 해역/출신 1~2줄 요약 + `sailStyle`, **20단계 함선 개조**(`Lv.1~20`), **10단계 무기 강화**(`Lv.1~10`, 전투 보너스 및 즉사 회피 보정), 특수 보물 장비 3종(대성공 획득), 사망 원인별 6종 씬 분류(`classifyDeathScene`) 구현
- `PirateSceneSVG.tsx`: 해역별 선체 3종(동양 정크/판옥·지중해 갤리·서양 범선) + 출신별 돛 디테일 + 20단계 외형 진화(Lv.20 유령 전함 포함), 후광·입체 구름·수면 반사광·선원 실루엣·랜턴·나부끼는 깃발·연기 링/파편/번개 및 **6종 사망 원인별 맞춤 일러스트**(수장·교수형·반란·폭발·전염병/아사·독살) 구현
- `PirateSurvivalGame.tsx` & `SEOContent.tsx`: 출항 준비 화면 설명 잘림 제거 + 초기 배 미리보기, `[장비 및 함선 육성]` 상단 배치(수리·포상·함선 개조·무기 강화), 고대비 다크 카드(`#F8FAFC` 본문 15~16px) 적용
- `npx eslint` (0 errors, 0 warnings) 및 `npm run build` (16개 정적 페이지) 통과 확인 완료

### Chapter 17 — '해적으로 살아남기' Canvas 연출·즉사 판정·함선 육성 고도화 (2026-12-01)
- `src/tests/pirate-survival/PirateSceneSVG.tsx`: HTML5 Canvas 실시간 다중 파도, 함선 물리 흔들림, 해역별 조명/해무/번개, 상황별 파티클(불꽃·포연·비·금화·심해 기포), 함선 등급(Lv.1~3) 외형 진화 렌더링으로 업그레이드
- `eaEvents.json` & `worldEvents.json` & `pirateData.ts`: `'실패'` 판정 제거 후 **`대성공 / 생존 / 치명상 / 사망(즉사)`** 4단계 + `hp` 스탯 + `deathReason` 40개 이벤트 전면 적용, 후반부 턴 난이도 보정 및 함선 등급 성공률 영구 보너스(+7%/+14%) 추가
- `PirateSurvivalGame.tsx` & `SEOContent.tsx`: 5대 스탯 HUD, 0.6초 나침반 회전, 피격 Screen Shake + 붉은 핏빛 비네트, 대성공 황금빛 광채, 매 턴 정비·육성 버튼 3종(선체 수리·포상 휴식·함선 개조), 붉은 테두리 사망 묘비명 카드 및 이모지 없는 복사 텍스트 업데이트
- `npx eslint` (0 errors, 0 warnings) 및 `npm run build` (16개 정적 페이지) 통과 확인 완료

### Chapter 16 — 8호 게임 '해적으로 살아남기(pirate-survival)' 추가 (2026-12-01)
- `src/app/layout.tsx`: 모바일 인앱 브라우저 대응 `min-h-[100dvh]` 적용
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`, `src/components/TestIcon.tsx`: `pirate-survival` 등록 (`personality`, `anchor`, `isNew: true`)
- `src/tests/pirate-survival/eaEvents.json` & `worldEvents.json`: 조선 남해안·동중국해 실제 역사 이벤트 15종 + 서양·세계 해적사 이벤트 25종(총 40개) 탑재
- `src/tests/pirate-survival/PirateSceneSVG.tsx`: 6개 해역별 색상 팔레트/파도 애니메이션 및 12종 `sceneType` 레트로 목판화 SVG 그래픽 구현 (외부 이미지 URL 미사용)
- `src/tests/pirate-survival/pirateData.ts` & `PirateSurvivalGame.tsx`: 출항 슬롯머신(15~45세, 6대 해역, 12종 출신, 4대 스탯), 주사위 4단계 확률 판정, `historyNote` 표시, 은퇴·사망 엔딩 및 결과 복사 구현
- `src/tests/pirate-survival/SEOContent.tsx`: 1,200자+ SEO 가이드 작성
- 40개 이벤트 스키마 검증, `npx eslint` (0 errors, 0 warnings) 및 `npm run build` (16개 정적 페이지) 통과 확인 완료

### Chapter 15 — 7호 게임 '절대 색감 테스트(color-sense)' 추가 (2026-12-01)
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`: `color-sense` 등록 (`sense` 카테고리, `eye`, `isNew: true`)
- `src/tests/color-sense/ColorSenseGame.tsx`: 30초 타임어택, 2×2~8×8 확장 그리드(`max-w-md w-full aspect-square`), HSL 명도·채도 차이 점진 감소, 오답 시 -2초 패널티, 4단계 등급 판정, `localStorage` 최고 기록 저장, 결과 복사 및 재도전 구현 (Next.js 16 `cacheComponents` 규칙 준수: 초기 렌더 `Math.random()` 미사용)
- `src/tests/color-sense/SEOContent.tsx`: 1,200자+ 절대 색감 가이드 작성
- `npx eslint` (0 errors, 0 warnings) 및 `npm run build` (15개 정적 페이지) 통과 확인 완료

### Chapter 14 — 6호 게임 '랜덤 인생 시뮬레이션(random-life)' 추가 (2026-12-01)
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`: `random-life` 등록 (`personality` 카테고리, `compass`, `isNew: true`)
- `src/tests/random-life/lifeData.json`: 25개국 출생 국가, 7종 가정환경, 28개 고유 특성, 36개 연령대별 이벤트(선택형·돌발형), 28개 최종 직업·묘비명 JSON 구축
- `src/tests/random-life/lifeEngine.ts`: 가중치 추첨, 확률 보정, 총자산 환산, 이모지 없는 깔끔한 쓰레드 공유 포맷(`buildThreadsShareText`) 구현
- `src/tests/random-life/RandomLifeGame.tsx`: 슬롯머신 출생 연출 → 10세~60세+ 선택 진행(조기 엔딩 포함) → 인생 결산 성적표 및 쓰레드 원클릭 복사 구현
- `src/tests/random-life/SEOContent.tsx`: 1,200자+ SEO 가이드 작성
- `npx eslint` (0 errors, 0 warnings) 및 `npm run build` (14개 정적 페이지) 통과 확인 완료

### Chapter 13 — 5호 게임 '브레인 머지(brain-merge)' 추가 (2026-12-01)
- `matter-js` + `@types/matter-js` 도입 (`package.json` / `package-lock.json`)
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`, `src/components/TestIcon.tsx`: `brain-merge` 등록 (`brain`, `cpu`, `isNew: true`)
- `src/tests/brain-merge/mergeConfig.ts`: 11단계 두뇌 진화 아이템(작은 생각 → 메모 → 아이디어 전구 → 돋보기 → 나침반 → 퍼즐 큐브 → 지식 백과 → 칩셋 → 신경망 → AI 코어 → 슈퍼 브레인) 및 캔버스 벡터 심볼 렌더링
- `src/tests/brain-merge/BrainMergeGame.tsx`: Matter.js 물리 낙하/합체, 데드라인 유예 감지, PC 마우스·모바일 터치 드래그 드롭(`touch-action: none`), 현재 점수/최고 기록(`localStorage`)/다음 아이템 HUD, 11단계 진화 도감, 게임오버 모달(최고 단계 아이콘·점수 공유 복사·다시 하기) 구현
- `src/tests/brain-merge/SEOContent.tsx`: 1,200자+ 브레인 머지 가이드 작성
- `npx eslint` (0 errors, 0 warnings) 및 `npm run build` 통과 확인 완료

### Chapter 12 — 모든 게임 뒤로가기·재진입 시 처음부터 초기화 적용 (2026-12-01)
- `src/components/FreshGameWrapper.tsx` 신설 및 `src/app/test/[slug]/page.tsx`에서 `<GameComponent />` 감싸기 적용:
  - Next.js 16 `cacheComponents` (`<Activity mode="hidden">`) 및 브라우저 `bfcache`(`pagehide` / `pageshow` `persisted`)로 인한 상태 보존을 해제하여, 모든 게임(시각 기억력, 뇌 나이, 스도쿠, 커넥션즈)에서 나갔다 다시 들어오면 항상 초기 상태로 리셋되도록 수정
- `src/tests/connections/ConnectionsGame.tsx`: 중간 진행 `localStorage` 저장/복원을 제거하여 재진입 시 처음부터 다시 시작되도록 통일
- `npx eslint` 및 `npm run build` 통과 확인 완료

### Chapter 11 — 4호 게임 '한국어 커넥션즈(connections)' 추가 (2026-12-01)
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`, `src/components/TestIcon.tsx`: `connections` 등록 (`brain`, `isNew: true`), `layers`/`grid` SVG 아이콘 및 16:10 미니 프리뷰 추가
- `src/tests/connections/puzzles.json`: 동음이의어·연상 함정·회문·숫자 말장난을 포함한 7일 치 한국어 문제 세트 JSON 내장
- `src/tests/connections/connectionsEngine.ts`: `YYYY-MM-DD` 기준 데일리 문제 인덱스 계산, 시드 셔플, 3/4 일치(`one-away`) 판별, `🟨🟩🟦🟪` 결과 공유 텍스트 생성
- `src/tests/connections/ConnectionsGame.tsx`: 4×4 모바일 반응형 단어 격자(글자 수별 폰트 조절), 정답 시 상단 그룹 합체(노랑→초록→파랑→보라), 4회 기회(Heart SVG), 섞기/선택 해제, 자정 자동 문제 전환 및 `localStorage` 상태 유지, 7일 회차 연습 전환, 결과 해설 및 원클릭 결과 복사 구현
- `src/tests/connections/SEOContent.tsx`: 1,200자+ 한국어 커넥션즈 가이드 작성
- `npx eslint` (수정/신규 파일 0 errors) 및 `npm run build` 통과 확인 완료

### Chapter 10 — 스도쿠 난이도 밸런스 조정 & '헬' 난이도 추가 (2026-11-27)
- `sudokuEngine.ts`, `SudokuGame.tsx`, `SEOContent.tsx`: 쉬움(목숨5·힌트3) ~ 전문가(목숨2·힌트1) + **헬(62빈칸·목숨1·노힌트)** 추가

### Chapter 9 — 스도쿠 게임 상용 앱 수준 고도화 (2026-11-27)
- `SudokuGame.tsx`: 3×3 서브그리드 분리 보드, 4단 난이도 알약 탭, 진행률 바, 콤보 배지, 행/열/박스 완성 플래시, 메모 내 동일 숫자 하이라이트, 입체 숫자 패드 적용

### Chapter 8 — 3호 게임 '클래식 스도쿠(sudoku)' 추가 & 상세 배너·랜덤 검색 예시 (2026-11-27)
- `src/app/test/[slug]/page.tsx`: 상단 다크 그라데이션 히어로 배너 추가 (미리보기 썸네일 + 제목 + 태그 + 설명)
- `Header.tsx`: 검색창 플레이스홀더에 `ex) <랜덤 게임명>` 표시
- `src/data/tests.ts`: `sudoku` 추가 (`isNew: true`, `brain`)
- `src/tests/sudoku/`: `sudokuEngine.ts` (유일해 보장 생성기), `SudokuGame.tsx` (난이도 4종, 실수 3회, 타이머/일시정지, 스마트 하이라이트, Undo/Erase/Notes/Hint, 키보드 단축키, `ResultCard` 연동), `SEOContent.tsx` (1,300자+ 가이드)

### Chapter 7 — 지락실 스타일 포털 레이아웃 적용 (2026-11-27)
- `globals.css`: 쿨그레이 배경(`#e2e6ec`~`#edf0f5`) + `word-break: keep-all`
- `Header.tsx`: 중앙 알약형 검색창(`/?q=...` 연동) + 모바일 검색 토글 + 인기게임 버튼
- `TestHub.tsx`, `TestCard.tsx`, `GamePreview.tsx`: 최대 980px 컨테이너, 2단 흰색 카테고리 바, PC 4열/모바일 2열 그리드, 16:10 게임 미리보기 썸네일, 우측 상단 `localStorage` 즐겨찾기 별표, `HOT`/`NEW` 섹션별 구성
- `Footer.tsx`: 지락실 스타일 공유 유도 버튼 + 정책 링크

### Chapter 6 — 캐주얼 오락실 UI 개편 및 카드 게임 프리뷰 추가 (2026-11-27)
- `src/components/GamePreview.tsx` 추가: 각 테스트 카드에 실제 게임 화면 축소 미리보기 노출
- `TestCard.tsx`, `page.tsx`, `Header.tsx`: 딱딱한 랩실 톤을 벗고 캐주얼 오락실 스타일(2px 보더, 직관적인 플레이 버튼, 상단 바로가기)로 개편
- 앞으로 새 테스트 추가 시 `GamePreview.tsx`에도 해당 `slug`의 미니 게임 화면 프리뷰를 함께 추가할 것

### Chapter 5 — 뇌 나이 측정기 3라운드 이후 정지 버그 수정 (2026-11-27)
- `BrainAgeGame.tsx`에서 `stroop-play` `useEffect` cleanup이 `clearTimers()`를 호출해 `advanceAfterFeedback`이 등록한 라운드 전환 `timerRef`를 취소시키던 문제 해결 (interval id만 독립적으로 `clearInterval` 처리)

### Chapter 4 — 전체 UI 이모지 제거 및 `lucide-react` SVG 아이콘 전면 적용 (2026-11-27)
- `lucide-react` 설치 및 `src/components/TestIcon.tsx` 신설
- `tests.ts`의 `icon` 필드를 이모지 대신 아이콘 키(`'brain'`, `'smartphone'` 등)로 전환
- 헤더, 푸터, 메인, 카테고리 탭, 카드, 결과 카드(인스타 스토리 포함), 두 게임 전체, about/contact/privacy 페이지의 모든 UI 이모지를 Lucide SVG 아이콘으로 교체

### Chapter 3 — 2호 테스트 '스마트폰 도파민 & 실제 뇌 나이 측정기 (brain-age)' 추가 (2026-11-27)
- `src/data/tests.ts`에 `brain-age` 추가, `src/app/test/[slug]/page.tsx` 레지스트리 등록
- `ResultCard.tsx`에 `customScoreDisplay`, `customShareText` optional props 추가
- `src/tests/brain-age/BrainAgeGame.tsx` 구현 (1~2R 0.8초 6자리 기억 / 3~4R 2초 스트룹 O·X / 5R 반응속도 → 18~64세 뇌 나이 산출)
- `src/tests/brain-age/SEOContent.tsx` 작성 (과학적 원리, 평균 기록 기준표, 도파민 디톡스 팁 1,200자+)
- 메인 페이지(`/`) 카드 노출 및 `/test/visual-memory` ↔ `/test/brain-age` 하단 추천 테스트 상호 연동 확인 완료

### Chapter 2 — 시각 기억력 테스트 격자 확장 오류 수정 (2026-11-27)
- 배포 사이트 URL: `https://brainpick-six.vercel.app`
- `VisualMemoryGame.tsx` 수정:
  - `levelup` 직후 `setLevel(nextLevel)`을 먼저 호출하던 문제로 3×3→4×4→5×5→6×6→7×7 전환 시 0.8~0.9초간 격자가 먼저 커지고 이전 `selectedTiles`가 엉뚱한 칸에 매핑되던 오류 수정
  - 그리드에 `key={level}`을 부여하여 레벨 전환 시 DOM 잔상 제거
  - 고정 높이 상태 표시줄로 레이아웃 밀림 방지, `wrongTiles` Set으로 동일 오답 타일 중복 감점 방지, `clearPendingTimeout()` 정리 강화

### Chapter 1 — 플랫폼 구축 및 첫 테스트(시각 기억력) 배포 (2026-11-27)
- `brain-tests` 폴더에 Next.js 프로젝트 생성 및 `html-to-image` 설치
- 메인 허브(`/`), 카테고리 필터, `TestCard`, `AdBanner`, `RecommendedTests`, `ResultCard` 구현
- **시각 기억력 테스트 (`visual-memory`)** 구현:
  - 3×3 → 7×7 격자 확장, 목숨 3개, 레벨별 등급(초보~초인) 및 상위 % 산정
  - SEO 가이드 1,200자 이상 작성 (`src/tests/visual-memory/SEOContent.tsx`)
- `npm run build` 및 로컬 `next start` 전체 라우트(`/`, `/test/visual-memory`, `/about`, `/contact`, `/privacy`) 200 OK 확인
- GitHub `brainpick` 저장소 생성 및 푸시, Vercel 연동 배포 완료
- 추가 개선: `ResultCard.tsx` 스토리 하단 도메인 동적 표시(`window.location.host`), `Footer.tsx` & `privacy/page.tsx` 연도/날짜 2026으로 갱신, `README.md` 및 `PROJECT_MEMORY.md` 작성

---

## 4. 환경 및 배포 규칙 (AI 필독)
1. **컴퓨터 초기화 대응**: 재부팅 시 로컬 파일/Node.js가 사라질 수 있음. 새 세션에서는 GitHub 저장소(`honesticoofficial-sketch/brainpick`)에서 코드를 가져오거나 REST API로 작업할 것.
2. **매 작업 후 반드시 `README.md` 및 `PROJECT_MEMORY.md` 업데이트**: 변경 내역, 새 테스트 목록, 수정 파일, 다음 할 일을 챕터 번호를 올려가며 상세히 기록 후 함께 GitHub에 푸시할 것.
3. **배포 전 검증**: `npm run build` 통과 확인 후 GitHub `main` 브랜치에 푸시 (Vercel 자동 배포).
4. **도메인 & 애드센스**: 초기에는 Vercel 무료 도메인(`.vercel.app`)으로 운영하며, 테스트가 충분히 쌓이면 추후 자체 도메인 연결 후 애드센스 신청 예정.
5. **UI 아이콘 절대 규칙 (사장님 요청)**: 웹사이트 UI(카드, 버튼, 헤더, 뱃지, 게임 화면 등)에 **절대 윈도우 기본 이모지(🧪, 🧠, 🔥, ❤️ 등)를 사용하지 말 것**. 반드시 `lucide-react` SVG 아이콘(`TestIcon.tsx` 포함)을 사용할 것. (단, 카톡/스레드 복사 텍스트 문자열 내부는 예외)
