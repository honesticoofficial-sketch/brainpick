# 🧪 브레인픽 (BrainPick) - 두뇌·성향 테스트 플랫폼

지락실(jiraksil.com) 스타일의 다양한 미니 테스트와 두뇌·성향 게임을 무한대로 추가할 수 있는 **Next.js (App Router) + TypeScript + Tailwind CSS** 기반 웹 플랫폼입니다.  
모바일(인스타·스레드 인앱 브라우저) 및 PC 완벽 반응형 지원, 결과 이미지 저장 및 SNS 공유 기능, 애드센스 승인용 구조가 기본 탑재되어 있습니다.

> ⚠️ **중요 안내 (다른 프로젝트와 완전 분리됨)**  
> 이 저장소(`brainpick`)는 기존 시세관리 시스템(`phone-price`)과 **완전히 별개의 프로젝트**입니다. 서로 어떠한 코드나 데이터도 공유하지 않습니다.

---

## 🛠 기술 스택
- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + 커스텀 애니메이션 (`globals.css`)
- **이미지 캡처**: `html-to-image` (인스타 스토리용 9:16 세로형 PNG 저장)
- **배포**: GitHub → Vercel 자동 배포

---

## 📂 폴더 구조

```text
src/
├── app/
│   ├── layout.tsx              # 공통 루트 레이아웃 (Noto Sans KR, Header/Footer, SEO 메타데이터)
│   ├── globals.css             # Tailwind v4 설정 + 애니메이션 + 아티클 타이포그래피
│   ├── page.tsx                # 메인 허브 페이지 (/)
│   ├── test/[slug]/page.tsx    # 개별 테스트 공통 레이아웃 (게임/SEO 레지스트리 포함)
│   ├── about/page.tsx          # 서비스 소개 (/about)
│   ├── contact/page.tsx        # 문의하기 (/contact)
│   └── privacy/page.tsx        # 개인정보처리방침 (/privacy - 애드센스 쿠키 안내 포함)
├── components/
│   ├── Header.tsx              # 상단 브랜드 헤더
│   ├── Footer.tsx              # 하단 푸터 (소개/문의/개인정보 링크)
│   ├── TestHub.tsx             # 카테고리 필터 탭 + 테스트 카드 그리드
│   ├── TestCard.tsx            # 개별 테스트 카드 (HOT/NEW 뱃지, 아이콘)
│   ├── AdBanner.tsx            # 애드센스 배너 예약 공간 (top 90px / mid 250px)
│   ├── RecommendedTests.tsx    # 하단 다른 테스트 추천 영역
│   ├── FreshGameWrapper.tsx    # 뒤로가기/이탈 후 재진입 시 게임 상태 강제 초기화 래퍼
│   └── ResultCard.tsx          # 공통 결과 카드 (인스타 이미지 저장 + 공유 문구 복사 + 토스트)
├── data/
│   └── tests.ts                # ⭐ 테스트 메타데이터 중앙 관리 배열
└── tests/
    ├── visual-memory/          # 1번 테스트: 시각 기억력 테스트
    │   ├── VisualMemoryGame.tsx
    │   └── SEOContent.tsx
    ├── brain-age/              # 2번 테스트: 스마트폰 도파민 & 실제 뇌 나이 측정기
    │   ├── BrainAgeGame.tsx
    │   └── SEOContent.tsx
    └── sudoku/                 # 3번 테스트: 클래식 스도쿠 (두뇌 논리 퍼즐)
        ├── sudokuEngine.ts
        ├── SudokuGame.tsx
        └── SEOContent.tsx
    └── connections/            # 4번 테스트: 한국어 커넥션즈 (단어 연상 추리)
        ├── puzzles.json
        ├── connectionsEngine.ts
        ├── ConnectionsGame.tsx
        └── SEOContent.tsx
    └── brain-merge/            # 5번 테스트: 브레인 머지 (2D 물리 수박게임 변형)
        ├── mergeConfig.ts
        ├── BrainMergeGame.tsx
        └── SEOContent.tsx
    └── random-life/            # 6번 테스트: 랜덤 인생 시뮬레이션 (쓰레드 공유형 확률 게임)
        ├── lifeData.json
        ├── lifeEngine.ts
        ├── RandomLifeGame.tsx
        └── SEOContent.tsx
    └── color-sense/            # 7번 테스트: 절대 색감 테스트 (30초 시각 감각 테스트)
        ├── ColorSenseGame.tsx
        └── SEOContent.tsx
    └── pirate-survival/        # 8번 테스트: 해적으로 살아남기 (세계사 해양 생존 RPG)
        ├── eaEvents.json
        ├── worldEvents.json
        ├── bossEvents.json
        ├── pirateData.ts
        ├── ShipIllustration.tsx
        ├── WeaponIllustration.tsx
        ├── AchievementEncyclopediaModal.tsx
        ├── VoyageReplayModal.tsx
        ├── PirateSceneSVG.tsx
        ├── PirateSurvivalGame.tsx
        └── SEOContent.tsx
    └── number-baseball/        # 9번 테스트: 숫자 야구 (Bulls & Cows)
        ├── BaseballArtwork.tsx
        ├── baseballEngine.ts
        ├── NumberBaseballGame.tsx
        └── SEOContent.tsx
    └── last-frequency/         # 10번 테스트: 마지막 주파수 (Last Frequency)
        ├── types.ts
        ├── saveService.ts
        ├── soundManager.ts
        ├── gameData.ts
        ├── gameEngine.ts
        ├── CharcoalCanvas.tsx
        ├── RadioDialModal.tsx
        ├── PrologueSequence.tsx
        ├── LastFrequencyGame.tsx
        └── SEOContent.tsx
```

---

## ➕ 새 테스트 추가하는 방법

1. **`src/data/tests.ts`** 의 `tests` 배열에 새 테스트 메타데이터(`id`, `slug`, `title`, `description`, `category`, `icon`, `isNew`/`isHot`)를 추가합니다.
   - 추가 즉시 메인 허브 페이지와 다른 테스트 하단의 '추천 테스트' 영역에 자동 반영됩니다.
2. **`src/tests/<slug>/`** 폴더를 만들고 게임 컴포넌트와 `SEOContent.tsx`(1,200자 이상 권장)를 작성합니다.
   - 게임 종료 시 `ResultCard` 컴포넌트를 렌더링하여 점수/등급/상위%/한줄코멘트를 전달합니다.
3. **`src/app/test/[slug]/page.tsx`** 의 `gameComponents` 와 `seoComponents` 객체에 새 `<slug>`를 등록합니다.

---

## 📝 작업 히스토리 (최근 업데이트)

### Chapter 33 (2026-12-01) — '마지막 주파수' `<This War of Mine>` 스타일 2.5D 목탄화 디오라마·볼류메트릭 조명·가구 파쇄·작업 게이지 전면 리뉴얼
- `src/tests/last-frequency/CharcoalCanvas.tsx`:
  - **2.5D 입체 단면도 & 칠흑(`#000000`) 액자 프레임**: 방의 뒷벽·사선 옆벽·나무 마루/체크무늬 타일 바닥 면 구분, 지붕 서까래·굴뚝·두꺼운 순수 검정 외벽/슬래브, 바깥 차가운 회푸른 안개 하늘(`#6b7a89`)·무너진 도시·앙상한 나뭇가지·빗줄기 구현
  - **절차적 목탄 빗금 텍스처 엔진**: `OffscreenCanvas` 기반 종이 질감 + 사선 연필 크로스해칭 패턴을 모든 벽면·그림자에 오버레이
  - **다중 레이어 볼류메트릭 조명 (`multiply`)**: 어둠 레이어 위에 깨진 벽/창문의 사선 빛줄기(God Ray)·모닥불(`#ff9d42`)·전등 광원 합성 (창문 판자 보수 시 실시간 빛 차단)
  - **실사 7.5등신 캐릭터 & 연속 계단/달리기 모션**: 작은 머리·관절·배낭·도끼질·광원 림 라이트 및 순간이동 없는 대각선 계단 오르내리기 구현
- `src/tests/last-frequency/types.ts`, `gameData.ts`, `LastFrequencyGame.tsx`:
  - 집 안 기존 가구(장롱·책장·흰 천 테이블·철제 선반)를 직접 도끼로 파쇄해 목재·못을 얻는 시스템, 모든 제작·수리·파쇄·수색에 실시간 **작업 진행 게이지(`%`)** 적용

### Chapter 32 (2026-12-01) — '마지막 주파수' `<This War of Mine>` 스타일 목탄화 의복 캐릭터 & 부드러운 계단 이동 모션 업그레이드
- `src/tests/last-frequency/CharcoalCanvas.tsx`, `src/components/GamePreview.tsx`:
  - 졸라맨 형태의 선형 팔다리를 전면 폐기하고, 테이퍼드 의복·바지·부츠 볼륨 다각형(`drawTaperedSegment`), 측면 얼굴 프로필(코·턱·비니·묶은 머리·털모자), 배낭·트렌치 코트 자락 흔들림·담요 주름·인형·쇠파이프 디테일이 살아있는 목탄화 캐릭터(`drawCharcoalCharacter`)로 전면 교체
  - 클릭 시 순간 이동 대신 목표 층까지 계단을 타고 걸어가는 부드러운 자동 보행 경로 이동 및 동행 가족 모닥불 쪼그려 앉기 모션 적용

### Chapter 31 (2026-12-01) — 10호 게임 '마지막 주파수 (Last Frequency)' 구축 및 메인 허브 연결
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`, `src/components/TestIcon.tsx`:
  - `last-frequency` 테스트 등록 (`personality` 카테고리, `radio` SVG 아이콘, `isNew: true`), 2D 목탄화·모닥불·실루엣·주파수 미리보기 추가 및 `max-w-7xl` 와이드 레이아웃 적용
- `src/tests/last-frequency/`:
  - `types.ts` & `saveService.ts`: 단일 `GameState` JSON 직렬화 및 향후 로그인 DB 연동을 위한 `saveGameData(state)` / `loadGameData()` 서비스 모듈 분리, 엔딩 도감 영구 저장 지원
  - `soundManager.ts`: Web Audio API 기반 무음원 실시간 사운드 합성 엔진 구축 (프롤로그 사이렌·폭발음·전화 두절, 라디오 백색 소음 & 공명음, 헬기 프로펠러, 문 노크, 빗소리, 모닥불, 발소리, 망치질, 심장박동, 음소거/볼륨 조절)
  - `CharcoalCanvas.tsx`: `<This War of Mine>` 스타일 2D 목탄화 단면도 건물 렌더링, `#ff9d42` 모닥불·전등·손전등 조명 대비, 7~7.5등신 2D 관절 분리 실루엣(아빠·엄마·아들·5살 딸·중상 입은 엄마·약탈자·생존자·변이체) 및 광원 림 라이트, 키보드(`A/D/W/S/E`)·마우스·모바일 터치 패드 지원
  - `gameData.ts`, `gameEngine.ts`, `PrologueSequence.tsx`, `RadioDialModal.tsx`, `LastFrequencyGame.tsx`, `SEOContent.tsx`:
    - 프롤로그 연출 → 주인공 3인(아빠/엄마/중학생 아들) 및 은신처 3종(아파트/빌라/단독주택) 선택
    - `[낮 은신처 활동] → [일일 정산 리포트] → [밤 역할 배치 및 외부 수색] → [수색 결과 리포트]` 화면 전환 구조, 88.5~108.0MHz 실제 다이얼 라디오 및 랜덤 시나리오·가짜 미끼 주파수
    - 외부 수색지 5곳(마트·철물점·의원·소방서·오염된 지하철/연구소), 4대 위협(생존 스탯·약탈자·생존자·후반부 변이체), 헬기 보급/방문객(창문 틈 엿보기)/딸 발열 이벤트, 6종 사망 엔딩 및 5종 클리어 멀티 엔딩(`다시 이어진 주파수`, `0.1MHz의 차이`, `괴물이 된 보호자`, `침묵 속의 생존`, `잿빛 심연의 진실`) + SEO 가이드 작성

### Chapter 30 (2026-12-01) — '숫자 야구' 5자리(어려움) 및 해커 모드(0~9 + A~F) 난이도 확장
- `src/tests/number-baseball/baseballEngine.ts`, `NumberBaseballGame.tsx`, `SEOContent.tsx`:
  - **4단 난이도 체계 확장**: `3자리 쉬움(9회)` · `4자리 보통(10회)`에 더해 **`5자리 어려움(0~9, 12회)`** 및 **`해커 모드(0~9 + 알파벳 A~F 16종 중 4자리, 13회)`** 추가
  - 5자리 전용 반응형 슬롯/기록 칩 축소 레이아웃, 해커 모드 전용 `A~F` 키패드 행 및 16칸(8×2) 추리 메모 바, 데스크톱 키보드 `A~F` 입력 지원, 난이도별 두뇌 등급 기준 보정 적용

### Chapter 29 (2026-12-01) — '숫자 야구' 3D 입체 음영 야구공·메이플 배트 일러스트(`BaseballArtwork.tsx`) 전면 교체
- `src/tests/number-baseball/BaseballArtwork.tsx` 신설:
  - 단순 선화 스타일을 폐기하고, 3D 구형 입체 음영·가죽 솔기 홈·베지어 곡선 기반 V자 쉐브론 겹실밥(`ProBaseballSVG`) 및 원통형 광택·나뭇결·그립 테이프가 적용된 메이플 배트(`ProBatAndBallSVG`, `ProSingleBatSVG`) 고품질 벡터 일러스트 구축
- `src/components/GamePreview.tsx`, `src/tests/number-baseball/NumberBaseballGame.tsx`:
  - 메인 카드 미리보기 및 게임 화면(중계 바·빈 이닝 상태·규칙 모달·홈런 결과 모달) 전체를 고품질 3D 야구공·배트 일러스트로 교체

### Chapter 28 (2026-12-01) — '숫자 야구' 밝은 야구장 잔디·하늘 컬러 테마 개편
- `src/components/GamePreview.tsx`:
  - 어두운 네온 톤을 제거하고 맑은 하늘·초록 외야 잔디·내야 흙 다이아몬드 아크 위에 나무 배트·야구공·순백색 점수판 카드를 배치해 화사한 스포츠 감성으로 개선
- `src/tests/number-baseball/NumberBaseballGame.tsx`:
  - 상단 전광판 및 결과/규칙 모달의 사이버틱한 다크 네온 색감을 **야구장 천연 잔디 그린(`#166534`~`#14532D`) + 순백색 숫자 카드** 팔레트로 전면 교체

### Chapter 27 (2026-12-01) — '숫자 야구' 미리보기 야구공·배트 일러스트 및 스타디움 전광판 UI 전면 고도화
- `src/components/GamePreview.tsx`:
  - 야구장 서치라이트·내야 다이아몬드 라인 배경 위에 스윙 궤적이 담긴 나무 야구 배트 + 빨간 실밥 야구공 속도선 벡터 SVG + LED 전광판 카드를 결합해 역동적인 16:10 썸네일 구현
- `src/tests/number-baseball/NumberBaseballGame.tsx`:
  - **야구장 전광판 메인 보드**: 딥 네이비 스타디움 전광판 하우징, LED 점등 입력 슬롯, 실시간 S/B/O 카운트 램프, 이닝 진행 트랙 바 및 중계 콜아웃(`PLAY BALL` / `STRIKE` / `BALL` / `OUT` / `HOME RUN`) 적용
  - **작전 메모 & 입체 3D 키패드**: 투구 기록 내 제외·후보 상태 연동 표시, 범례가 추가된 0~9 작전 메모 바, `border-b-[3px]` 입체 오락실 숫자 키패드, 야구공·교차 배트 커스텀 엠블럼 SVG 적용

### Chapter 26 (2026-12-01) — 9호 게임 '숫자 야구 (Bulls & Cows)' 추가
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`, `src/components/TestIcon.tsx`:
  - `number-baseball` 테스트 등록 (`brain` 카테고리, `hash` SVG 아이콘, `isNew: true`), 메인 카드 16:10 미리보기 및 상세 라우트 연결
- `src/tests/number-baseball/`:
  - `baseballEngine.ts`: `YYYY-MM-DD` 시드 기반 '오늘의 암호(데일리)' 및 랜덤 '무한 모드' 정답 생성, S/B/OUT 판정, `localStorage` 데일리 기록 저장, 두뇌 등급(`천재 해커`·`예리한 명탐정`·`끈기의 승부사`) 및 스포일러 방지 `🟢🟡⚪` 결과 공유 텍스트 생성
  - `NumberBaseballGame.tsx`: 모바일 우선 노스크롤 레이아웃, 데일리/무한 모드 탭, 3자리(9회)/4자리(10회) 난이도 토글, `?` 10초 규칙 모달, 상단 입력 슬롯, 자동 스크롤 시도 기록 리스트(초록 S/노랑·주황 B/회색 OUT 배지), 0~9 추리 메모 바(제외/후보 표시), OS 키보드 차단 전용 키패드(중복 숫자 비활성화), 결과 모달 및 `"복사되었습니다"` 토스트 구현
  - `SEOContent.tsx`: 숫자 야구 규칙·경우의 수·두뇌 등급표·필승 전략 SEO 가이드(1,200자+) 작성

### Chapter 25 (2026-12-01) — '해적으로 살아남기' 50종 본문·선택지 맥락 연결, 역사 노트 75자 압축, 해역 위기 보정 툴팁 & 비수익 스탯 정합성 개편
- `eaEvents.json`, `worldEvents.json`, `bossEvents.json`:
  - **50종 전체 본문(`description`) 전면 리라이팅**: 각 사건의 위기 상황(지형·적 규모·함정)과 4개 선택지(돌파·거래·뇌물/협상·정비/퇴각)의 모든 NPC·환경 복선을 3~4문장으로 자연스럽게 녹여 서사 연결성 100% 확보
  - **역사 기록 노트(`historyNote`) 75자 이내 압축**: 전체 50종 이벤트를 핵심 연도 + 실존 인물/사건 + 의의 중심의 1~2문장(공백 포함 75자 이하)으로 압축해 카드 공간 효율 및 가독성 대폭 개선
  - **휴식·정비·후퇴 선택지 스탯 정합성 교정**: 단순 보급(코코넛·민물·약초)·선체 수리·은신·후퇴·탈출 선택지 성공/대성공 시 `gold`가 오르지 않도록 `0`으로 정리하고 체력(`hp`)·내구도(`hull`)·충성도(`loyalty`) 회복 중심으로 내러티브 및 보상 일치화
- `src/tests/pirate-survival/PirateSurvivalGame.tsx`:
  - **위기 보정 배지 개선**: 보정 0%(`1~2턴`)일 때 배지를 숨기고, 3턴 이상 시 `해역 위기 보정 -X%` 표기와 호버(`group-hover`)·터치 토글(`showThreatTooltip`)로 `"항해 턴이 누적되어 적의 경계가 삼엄해졌습니다 (성공률 보정)"` 안내 툴팁 제공

### Chapter 24 (2026-12-01) — '해적으로 살아남기' 다크 히어로 시작 화면·비전체화면 무잘림 레이아웃·단판 로그라이크 미션·주점 씬 고도화·회상 앨범 모달
- `src/tests/pirate-survival/PirateSurvivalGame.tsx`, `PirateSceneSVG.tsx`:
  - **일체형 다크 히어로 시작 화면 (`idle`)**: 좌측 장면 + 우측 타이틀/버튼을 단일 `#0B1120 border-slate-800` 12컬럼 카드(`items-stretch`)로 통합하고 일러스트 우측 경계 그라데이션 페이드·`noFrame`·모바일 `h-[28dvh]` 적용
  - **비전체화면 PC(`700~850px`) & 모바일 `100dvh` 노스크롤 개편**: `lg:h-[calc(100dvh-72px)] lg:max-h-[820px] lg:min-h-[560px]` 기준 좌측 가변 장면(`flex-1 min-h-[160px]`) + 슬림 스탯 + 컴팩트 정비 패널 및 모바일 접이식 정비 바(`선단 정비 및 강화 열기`) 적용
  - **주점 선실 일러스트(`tavern`) 전면 리뉴얼**: 오크나무 판벽·천장 들보 나뭇결, 철제 테두리 오크통 2개, 흔들리는 황동 촛불 랜턴, 아치형 격자 창문 밖 밤바다/초승달/정박 함선, 보물지도·강철 단검·초·거품 럼주 머그잔·술병 렌더링
- `src/tests/pirate-survival/pirateData.ts`, `AchievementEncyclopediaModal.tsx`, `eaEvents.json`, `worldEvents.json`, `bossEvents.json`:
  - **단판 로그라이크 즉시 보상 미션 10종**: 영구 계승(`short_life`, `pirate_king_qual`) 제거 후 매 출항 공정 초기화 및 즉시 보상 미션 10종(`first_miracle` · `gambler_comeback` 등)과 3.5초 상단 황금 배지 알림 적용
  - **안전 선택지 즉사 제거 & 지불 로직 일관성**: `위험도: 낮음/보통` 117건 `instant_death: null` 지정(즉사 판정은 `높음/극한/보스전` 83건 전용), 금전 지불형 선택지 `gold <= 0` 교정 및 `requirement.consume` 차감 반영
- `src/tests/pirate-survival/VoyageReplayModal.tsx` 신설:
  - 매 턴 장면·선택지·결과·스탯 증감을 스냅샷 기록(`voyageLogs`)하고 승리/사망 엔딩 화면 `[지난 항해 회상하기 (총 N턴)]` 버튼으로 이전/다음 턴 회상 모달 제공

### Chapter 23 (2026-12-01) — '해적으로 살아남기' PC 좌우 분할 100dvh·모바일 노스크롤·장면 일러스트·역사 노트·뇌물 로직 수정
- `src/app/test/[slug]/page.tsx`, `PirateSurvivalGame.tsx`:
  - **PC 2단 좌우 분할 (`lg:` 이상 `100dvh`)**: `pirate-survival` 전용 `max-w-7xl` 확장 및 `grid-cols-12` 좌우 2단 레이아웃 적용 (좌측 7컬럼: 장면 뷰어 ~62% + 5대 스탯 1줄 + 가로형 4버튼 육성 패널 / 우측 5컬럼: 사건 본문 + 역사 노트 + 선택지)
  - **모바일 노스크롤 최적화**: 상단 장면 `h-[23dvh]`, 슬림 1줄 스탯 바, 접이식 1줄 정비 바(`선단 정비 · 강화`) 적용 및 `#111827`/`#1E293B` 딥 네이비 슬레이트 + `#F1F5F9` 본문 · Pretendard/Noto Sans KR 타이포그래피 통일
- `src/tests/pirate-survival/PirateSceneSVG.tsx`:
  - **장면 일러스트 전면 고도화**: 원경(빛내림 기둥·갈매기·원경 범선) → 중경(기암괴석 절벽·울돌목 소용돌이·포격 물기둥·야자수 열대섬) → 근경(내 함선 + 우측 상대 전함 SVG 오버레이·달빛 항구 창문가 주점 선실·옥새 찍힌 왕실 칙서) 3단 원근 레이어 구현
- `eaEvents.json`, `worldEvents.json`, `bossEvents.json`:
  - **50종 전체 `historyNote` 보강**: 구체적 연도, 실존 인물, 사건 배경과 역사적 결과를 담은 2~3문장 고품질 역사 해설로 전면 개편
  - **뇌물·통행세 모순 수정**: 금전 지불·뇌물형 선택지 22건 전수 교정(성공 시에도 은화가 늘지 않고 `gold <= 0` 차감 대신 체력·내구·충성·악명 보상으로 개편)

### Chapter 22 (2026-12-01) — '해적으로 살아남기' 보스 밸런스·히든 미션 10종·21종 업적 도감·4대 엔딩·조건부 잠금 통합 업데이트
- `src/tests/pirate-survival/pirateData.ts`, `PirateSceneSVG.tsx`:
  - **보스전 초반 출현 억제 & 연출 보강**: `turn >= 12 && (shipLevel >= 12 || weaponLevel >= 6)` 조건 + 턴당 25% 상한 + 최소 4턴 쿨타임 적용 (`canBossAppear`), 조우 시 핏빛 폭풍우 하늘·번개 섬광 + 우측 고디테일 보스 기함 SVG 오버레이(`bossOverlayRef`) 추가
  - **히든 미션 10종(`HIDDEN_MISSIONS`) & 영구 계승 보상**: `단명왕`·`구사일생`·`불사신`·`선상 성인군자`·`평화주의 해적`·`바다의 벼락부자`·`지옥에서 돌아온 자`·`무적의 선단`·`대함대 학살자`·`해적왕의 자격` 구현 및 실시간 3.5초 상단 황금 배지 알림 연출
  - **4대 클리어 엔딩(`CLEAR_ENDINGS`) & 자발적 [은퇴 및 왕좌 선언]**: 65세 자동 귀향 외 *대양의 절대자 해적왕 / 전설의 해상 거상 / 왕실 수군 제독* 조건 충족 시 상단 황금 버튼 활성화
  - **선택지 조건부 잠금(`requirement`)**: 전체 50종 이벤트 중 이벤트당 1~2개 특수 선택지에 `gold`/`infamy`/`shipLevel`/`weaponLevel` 조건 부여(최소 2개는 항상 열려 있도록 보장)
- `src/tests/pirate-survival/AchievementEncyclopediaModal.tsx` 신설:
  - `localStorage` 영구 저장 기반 21종 수집률 프로그레스 바 + 3개 탭(히든 미션 10종 · 승리 엔딩 4종 · 사망 기록 7종 미니 일러스트) 구현 및 시작/엔딩 화면 진입 버튼 연동

### Chapter 21 (2026-12-01) — '해적으로 살아남기' 수면 밀착 물리 연출 · 출신↔별호 100% 연동 · 50종 이벤트 4선택지 확장 · 스탯 변동 미리보기 UI
- `src/tests/pirate-survival/PirateSceneSVG.tsx`, `ShipIllustration.tsx`:
  - **배 공중 부양 버그 수정**: `WATER_SURFACE_Y` 기준으로 배 홀수선을 내리고 2중 Canvas(`bgCanvas` + `fgCanvas`) 구조를 도입해 선체 하단 ~15%가 앞쪽 반투명 파도(`foregroundWave`) 뒤에 살짝 잠기며 물보라(포말) 타원 라인과 파도 출렁임이 동기화되도록 개선
- `src/tests/pirate-survival/pirateData.ts`, `PirateSurvivalGame.tsx`:
  - **이름 카드 가독성 개선**: 우측 회색·흰색 그라데이션 제거 및 딥 옵시디언(`#0B1120`) 단색 배경 + `border-amber-500/50` + `#FFFFFF`/`#FBBF24` 고대비 적용
  - **[출신 배경 ↔ 별호] 100% 연동**: 12종 전체 출신 배경 객체에 맞춤형 유머 별호 5종씩(`epithets`)을 직접 내장해 출신 배경과 해역 본명이 스토리로 이어지도록 개선
  - **선택지 스탯 미리보기 UI (`getChoiceStatPreview`)**: 선택지 버튼 하단 `[위험도 배지]` 아래에 에메랄드(`성공: 은화↑ 악명↑`)와 코랄(`위기: 내구↓ 체력↓ · 즉사위험`) 요약 태그 자동 계산·표시
- `eaEvents.json`, `worldEvents.json`, `bossEvents.json`:
  - 일반 40종 + 보스 10종 **총 50개 전체 이벤트**를 `[정면 강습/승부수]`, `[기습/전술 우회]`, `[협상/뇌물/계략]`, `[신중 후퇴/선원 보호]` **4개 전략 선택지**(총 200개 선택지, 모두 4단계 결과 완비)로 확장

### Chapter 20 (2026-12-01) — '해적으로 살아남기' 해적 이름 생성기 · 20종 함선 & 10종 무기 SVG · 7종 사망 장소/원인별 일러스트 고도화
- `src/tests/pirate-survival/pirateData.ts`:
  - **시대·해역 맞춤형 해적 이름 생성기**(`generatePirateName`): 36종 유머러스한 별호(`PIRATE_EPITHETS`) + 6대 해역/시대별 본명 풀(`REGION_BASE_NAMES`) 조합
  - **사망 7종 씬 분기 매핑**(`getDeathSceneType`): `tavern_gunfight`, `mutiny_betrayal`, `execution_gallows`, `explosion_fire`, `disease_starvation`, `poison_trap`, `sinking_wreck` 및 육지 사망 배지(`locationBadge`, `isLandDeath`) 추가
  - 무기 10단계 명칭 최신화(`WEAPON_UPGRADES`)
- `src/tests/pirate-survival/ShipIllustration.tsx`, `WeaponIllustration.tsx` 신설:
  - `Lv.1` 통나무 뗏목 ~ `Lv.20` 신화 속 유령 전열함까지 **20단계 함선 전 등급 완전 개별 SVG** 구현
  - `Lv.1` 녹슨 단검 ~ `Lv.10` 전설의 심해 제독 신기 세트까지 **10단계 무기 전 등급 완전 개별 SVG** 구현
- `src/tests/pirate-survival/PirateSceneSVG.tsx`, `PirateSurvivalGame.tsx`:
  - 상단 Canvas 바다·하늘 장면 뷰어 위에 등급별 `<ShipIllustration />` 실시간 파도 흔들림 오버레이 연동 + `[장비 및 함선 육성]` 패널 내 함선·무기 프리뷰 카드 및 강화 시 광채(Glow) 애니메이션 추가
  - 슬롯머신 출항 이름 연출, 상단 상태바/묘비명 헤더/결과 복사에 해적 명호 노출, 육지 사망 시 함선 등급 배지 숨김 및 사망 장소 배지 표기, `0년 항해` → `N턴 만에 단명` 표기 개선

### Chapter 19 (2026-12-01) — '해적으로 살아남기' 후반부 초강력 보스급 역사 해전 10종 추가
- `src/tests/pirate-survival/bossEvents.json` 신설:
  - 1588 스페인 무적함대, 1598 노량 해전, 1695 무굴 간즈이사와이, 1780 영국 1급 전열함, 1809 청·포르투갈 란타우 봉쇄전, 1571 레판토 해전, 1702 비고만 대보물선단, 1662 질란디아 대만 패권전, 1718 메이너드 대위 토벌대, 1743 마닐라 갤리온 코바동가까지 총 10종 보스 이벤트 추가 (총 50개 역사 이벤트 달성)
- `src/tests/pirate-survival/pirateData.ts`:
  - **등장 조건**: 8턴 이상이거나 함선 `Lv.12` 이상일 때 보스 이벤트(`isBoss: true`) 풀 합류
  - **전투력 연동 확률식**: `combatPower = (shipLevel * 2.2) + (weaponLevel * 2.5)` 기반 성공률 대폭 가산 및 저스펙 조우 시 즉사 위험 극대화
- `src/tests/pirate-survival/PirateSceneSVG.tsx`, `PirateSurvivalGame.tsx`:
  - 보스 조우 시 붉은 금빛 테두리 + `[대함대 보스 조우 · 최고 위험 경보]` 배지 표시
  - 캔버스 내 붉은 전쟁 하늘 조명, 다수의 적 전함 대함대 실루엣, 짙은 포연·불꽃 파티클 연출 추가

### Chapter 18 (2026-12-01) — '해적으로 살아남기' 20단계 함선 · 10단계 무기 · 고대비 UI · 6종 사망 일러스트 전면 업그레이드
- `src/tests/pirate-survival/pirateData.ts`:
  - 출항 해역(6종)·출신 배경(12종) 설명을 잘림 없는 위트 있는 1~2줄 요약으로 재정비하고 `sailStyle` 속성 추가
  - **함선 개조 20단계 확장** (`Lv.1` 낡은 뗏목 → `Lv.13` 철갑 귀선 → `Lv.20` 전설의 유령 전함) 및 **무기 강화 10단계** (`Lv.1` 녹슨 단검 → `Lv.10` 전설의 함장 무구 세트) + 특수 보물 장비 3종(`정밀 망원경`, `철갑 방패`, `행운의 나침반`) 구현
  - 사망 원인 분류 함수(`classifyDeathScene`)로 6종 맞춤 사망 엔딩 일러스트 매칭
- `src/tests/pirate-survival/PirateSceneSVG.tsx`:
  - 해역별 선체 구조(동양 늑골 정크·판옥선 / 지중해 라틴 돛 갤리선 / 서양 사각 돛 범선) 및 출신별 돛 디테일(기워 입은 패치·해군 문장·해적 깃발), 20단계 성장 외형 진화 구현
  - 태양·달 후광, 흐르는 입체 구름, 수면 반사광, 갑판 선원 실루엣, 흔들리는 랜턴, 나부끼는 깃발, 포연 링·나무 파편·빗줄기·번개 및 **사망 원인별 전용 엔딩 일러스트 6종**(수장·처형·반란·폭발·질병·독살) 구현
- `src/tests/pirate-survival/PirateSurvivalGame.tsx`, `SEOContent.tsx`:
  - 출항 준비 완료 화면 설명 `...` 잘림 제거 및 초기 함선 미리보기 배치
  - `[장비 및 함선 육성]` 패널을 상단 상태바 바로 아래로 이동, `무기 강화` 버튼 및 보물 장비 배지 추가
  - 고대비 다크 스토리 카드(`#F8FAFC` 본문 15~16px, 골드·코랄 강조, 구분된 역사 기록 노트 박스) 적용

### Chapter 17 (2026-12-01) — '해적으로 살아남기' HTML5 Canvas 애니메이션 · 하드코어 육성/즉사 시스템 고도화
- `src/tests/pirate-survival/PirateSceneSVG.tsx`:
  - HTML5 Canvas 60fps 실시간 다중 파도 + 함선 흔들림 물리 모션 + 해역별 대기/해무/번개 조명 + 상황별 실시간 파티클(포연·불꽃·빗줄기·금화·기포) 구현
  - 함선 개조 등급(`Lv.1` 단돛 조각배 → `Lv.2` 쌍돛 범선 → `Lv.3` 3단 돛 대형 전함)에 따른 선박 외형 실시간 진화 렌더링
- `src/tests/pirate-survival/eaEvents.json`, `worldEvents.json`, `pirateData.ts`, `PirateSurvivalGame.tsx`, `SEOContent.tsx`:
  - 기존 `'실패'` 판정 삭제 → **`대성공` · `생존` · `치명상` · `사망(즉사)`** 4단계 하드코어 판정 및 구체적 사망 사유(`deathReason`) 40개 이벤트 전면 적용
  - **5대 스탯(선장 체력 HP · 함선 내구도 · 선원 충성도 · 은화 · 악명)** + 선택지 즉사 위험 경고 배지 도입
  - 매 턴 은화를 소모하는 **선단 정비/육성 패널 3종**(선체 수리 `-30`, 선원 포상·휴식 `-25`, 함선 개조 `-120`) 및 턴 경과 난이도 상승 밸런스 추가
  - 0.6초 주사위/나침반 회전 긴장 연출, 피격 시 화면 흔들림 + 붉은 핏빛 비네트, 대성공 시 황금빛 광채 연출
  - 사망 엔딩 붉은 핏빛 테두리 묘비명 카드(사망 나이·원인·함선 등급·생존 턴 수) 및 클립보드 결과 복사 반영

### Chapter 16 (2026-12-01) — 8호 게임 '해적으로 살아남기(pirate-survival)' 추가
- `src/app/layout.tsx`, `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`, `src/components/TestIcon.tsx`:
  - 인앱 브라우저 주소창 대응 `min-h-[100dvh]` 레이아웃 적용
  - `pirate-survival` 등록 (`personality`, `anchor` 아이콘, `isNew: true`), 16:10 해적선 미리보기 및 상세 라우트 연결
- `src/tests/pirate-survival/`:
  - `eaEvents.json`: 조선 남해안·동중국해 실제 역사 이벤트 15종(왕직, 을묘왜변, 척계광, 조운선, 거북선, 정지룡, 정성공, 하멜 표류, 울돌목, 펑후 해전 등) 원형 그대로 탑재
  - `worldEvents.json`: 카리브해·남중국해·지중해·인도양·북대서양 및 전 해역 공통 위기 이벤트 25종 구축 (총 40개 이벤트)
  - `PirateSceneSVG.tsx`: 외부 이미지 URL 없이 6대 해역별 하늘·바다 팔레트 + 파도 애니메이션과 12종 상황별(`voyage`, `storm`, `battle`, `eastern_fleet`, `tavern`, `treasure`, `mutiny`, `pardon`, `shipwreck`, `gallows`, `ending_glory`, `ending_death`) 레트로 목판화 SVG 일러스트 구현
  - `pirateData.ts`, `PirateSurvivalGame.tsx`: 슬롯머신 출항(나이 15~45세, 6대 해역, 12종 출신 배경, 4대 스탯), 위험도 힌트 기반 선택지, 주사위 확률 4단계 판정(`대성공/성공/실패/치명적 실패`), `historyNote`, 55세 이후 은퇴 선택 및 내구도·충성도·은화 바닥 시 사망 엔딩, 결과 복사 지원
  - `SEOContent.tsx`: 세계사 해양 생존 가이드(1,200자+) 작성

### Chapter 15 (2026-12-01) — 7호 게임 '절대 색감 테스트(color-sense)' 추가
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`:
  - `color-sense` 등록 (`sense` 카테고리 첫 테스트, `eye` 아이콘, `isNew: true`), 16:10 미리보기 및 상세 라우트 연결
- `src/tests/color-sense/`:
  - `ColorSenseGame.tsx`: 30초 제한 시간 내 2×2 → 최대 8×8 확장 그리드에서 미세하게 다른 색 타일 1개 찾기, 스테이지별 HSL 명도·채도 차이 점진 축소, 오답 시 2초 차감 패널티, `max-w-md w-full aspect-square` 모바일 오터치 방지 반응형 그리드, 4단계 등급 판정(35+ 인간 스포이드 ~ 15 미만 모니터 밝기 확인 요망), `localStorage` 최고 기록 저장 및 결과 복사/다시 도전 지원
  - `SEOContent.tsx`: 절대 색감 원리·등급 기준표·실전 팁 SEO 가이드(1,200자+) 작성

### Chapter 14 (2026-12-01) — 6호 게임 '랜덤 인생 시뮬레이션(random-life)' 추가
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`:
  - `random-life` 등록 (`personality` 카테고리 첫 테스트, `compass` 아이콘, `isNew: true`), 16:10 미리보기 및 상세 라우트 연결
- `src/tests/random-life/`:
  - `lifeData.json`: 외부 API 없이 다채로운 전개가 가능한 내부 JSON 데이터 풀 구축 (국가 25개국, 가정환경 7종, 고유 특성 28개, 연령대별 이벤트 36개, 최종 직업·묘비명 28개)
  - `lifeEngine.ts`: 가중치 출생 추첨, 특성 기반 확률 보정, 총자산 원화 환산, 이모지 없는 깔끔한 쓰레드(Threads) 공유 텍스트 포맷 생성
  - `RandomLifeGame.tsx`: 출생 뽑기 슬롯머신 4단계 정지 연출, 10세~60세+ 연령대별 선택/돌발 이벤트 및 부·건강·행복 3대 스탯 게이지, 건강/부 0 도달 시 조기 엔딩, 최종 인생 성적표(직업·총자산·최고 업적·한 줄 묘비명) 및 `쓰레드에 결과 복사하기` 원클릭 지원
  - `SEOContent.tsx`: 랜덤 인생 시뮬레이션 가이드(1,200자+) 작성

### Chapter 13 (2026-12-01) — 5호 게임 '브레인 머지(brain-merge)' 추가
- `package.json`, `package-lock.json`: `matter-js` 및 `@types/matter-js` 설치
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`, `src/components/TestIcon.tsx`:
  - `brain-merge` 테스트 등록 (`brain`, `cpu` 아이콘, `isNew: true`), 16:10 미리보기 및 상세 라우트 등록
- `src/tests/brain-merge/`:
  - `mergeConfig.ts`: 1단계(작은 생각) ~ 11단계(슈퍼 브레인) 반지름·색상·점수·벡터 원형 오브젝트 드로잉 정의
  - `BrainMergeGame.tsx`: Matter.js 2D 물리 엔진 기반 낙하·충돌·합체, 단일 머지 가드, 파티클/점수 팝업, 데드라인 초과 2.2초 유예 후 게임오버 모달, PC 마우스 이동·클릭 및 모바일 터치 드래그·드롭(`touch-action: none` 스크롤 차단), `localStorage` 최고 기록 저장, 결과 공유 문구 복사 및 재시작 지원
  - `SEOContent.tsx`: 11단계 진화 도감 및 고득점 공략 가이드(1,200자+) 작성

### Chapter 12 (2026-12-01) — 모든 게임 뒤로가기·이탈 후 재진입 시 처음부터 재시작 처리
- `src/components/FreshGameWrapper.tsx` 신설 및 `src/app/test/[slug]/page.tsx` 적용:
  - Next.js 16 `<Activity>` 라우터 캐시 및 브라우저 `bfcache`(`pagehide`/`pageshow`) 환경에서 뒤로가기·페이지 이탈 후 재진입 시 게임이 멈춘 상태 그대로 남아있지 않고 항상 `key`를 갱신해 처음부터 새로 시작되도록 처리
- `src/tests/connections/ConnectionsGame.tsx`:
  - 재진입 시 이전 진행 상태가 복원되지 않도록 중간 `localStorage` 자동 복원 제거

### Chapter 11 (2026-12-01) — 4호 게임 '한국어 커넥션즈(connections)' 추가
- `src/data/tests.ts`, `src/app/test/[slug]/page.tsx`, `src/components/GamePreview.tsx`, `src/components/TestIcon.tsx`:
  - `connections` 테스트 메타데이터, SVG 아이콘(`layers`, `grid`), 16:10 카드 미리보기 및 상세 라우트 등록
- `src/tests/connections/`:
  - `puzzles.json`: 동음이의어·회문·연상 함정이 포함된 고품질 한국어 커넥션즈 7일 치 문제 세트 JSON 탑재
  - `connectionsEngine.ts`: `YYYY-MM-DD` 기반 데일리 문제 자동 매칭, 시드 셔플, 4일치/3일치(`하나만 다릅니다!`) 판정 및 `🟨🟩🟦🟪` 공유 문구 생성
  - `ConnectionsGame.tsx`: 4×4 반응형 단어 격자, 최대 4개 선택 토글, 정답 그룹 상단 공개(노랑→초록→파랑→보라), 4개 하트 기회 및 중복 조합 방지, 섞기/선택 해제, 자정 자동 전환 및 `localStorage` 진행 저장, 7일 회차 연습 전환, 정답 해설 및 결과 복사하기 원클릭 지원
  - `SEOContent.tsx`: 한국어 커넥션즈 규칙, 4단계 난이도, 실전 공략법 SEO 가이드(1,200자+) 작성

### Chapter 10 (2026-11-27) — 스도쿠 난이도별 목숨·힌트 차등 및 '헬' 난이도 추가
- `src/tests/sudoku/sudokuEngine.ts`, `SudokuGame.tsx`, `SEOContent.tsx`:
  - 난이도별 목숨/힌트 차등 적용: 쉬움(34빈칸·목숨5·힌트3), 보통(44·목숨3·힌트2), 어려움(52·목숨3·힌트1), 전문가(58·목숨2·힌트1), **헬(62·목숨1·노힌트)**
  - 헬 난이도 클리어 시 `상위 1% 스도쿠 신(GOD)` 특별 등급 부여

### Chapter 9 (2026-11-27) — 스도쿠 게임 UI·손맛·시각적 완성도 업그레이드
- `src/tests/sudoku/SudokuGame.tsx` 고도화:
  - 3×3 서브그리드 분리형 2.5px 칼각 보드 디자인
  - 4단 난이도 알약 탭 + `새 게임` 버튼 + 진행률 바(`%`) + 연속 정답 콤보 배지
  - 정답 팝 애니메이션, 오답 흔들림(`shake`), 행·열·박스 완성 시 에메랄드 축하 플래시
  - 메모 내 동일 숫자 하이라이트 기능 추가
  - 숫자 패드 입체 버튼 + 완료 시 체크 아이콘 + 현재 선택 숫자 강조

### Chapter 8 (2026-11-27) — 3호 게임 '클래식 스도쿠' 추가 & 상세 상단 배너·랜덤 검색 예시 적용
- **개별 테스트 상단 배너 (`src/app/test/[slug]/page.tsx`)**: 지락실 스타일의 다크 그라데이션 히어로 배너(좌측 게임 미리보기 썸네일 + 우측 제목·태그·설명) 적용
- **검색창 랜덤 예시 (`src/components/Header.tsx`)**: `tests` 목록에서 무작위 게임 이름을 뽑아 `ex) ...` 형태로 플레이스홀더 표시
- **클래식 스도쿠 (`sudoku`) 구현**:
  - `src/tests/sudoku/sudokuEngine.ts`: MRV 휴리스틱 기반 유일해(Unique Solution) 보장 퍼즐 생성 (쉬움 35 / 보통 45 / 어려움 52 / 전문가 58 빈칸)
  - `src/tests/sudoku/SudokuGame.tsx`: 난이도 선택, 실수 0/3 게임오버, 타이머·일시정지, 스마트 하이라이트, 실행취소/지우개/메모(자동제거)/힌트(3회), 숫자패드 남은 개수, 키보드 단축키, `ResultCard` 연동
  - `src/tests/sudoku/SEOContent.tsx`: 1,300자+ 스도쿠 규칙·풀이 공식·기준표·뇌 건강 효과 가이드

### Chapter 7 (2026-11-27) — 지락실(jiraksil.com) 스타일 포털 레이아웃 전면 개편
- 전체 배경을 차분한 쿨그레이 그라데이션으로 변경하고 순백색 컴팩트 카드(`16:10` 게임 미리보기 썸네일 + 우측 하단 카테고리 칩 + 별표 즐겨찾기) 적용
- `Header.tsx`: 좌측 로고 + 중앙 알약형 검색창(모바일 토글 포함) + 우측 인기게임 버튼 구성
- `TestHub.tsx`: 2단 흰색 둥근 카테고리 바 + 상단 광고 + `MY 즐겨찾기` / `HOT 실시간 인기` / `NEW 새로 등록` / `전체 테스트 모음` 섹션별 그리드(PC 4열 / 모바일 2열)
- `Footer.tsx`: 하단 공유 유도 그라데이션 버튼 + 정책 링크 구성

### Chapter 6 (2026-11-27) — 캐주얼 오락실 스타일 개편 & 카드 내 게임 화면 프리뷰 적용
- `src/components/GamePreview.tsx` 추가: 메인/추천 카드 상단에 실제 게임 화면 축소 미리보기(3×3 격자, 5라운드 미니 카드 등) 표시
- `src/components/TestCard.tsx`, `src/app/page.tsx`, `src/components/Header.tsx`: 지락실(jiraksil.com) 감성의 친근하고 캐주얼한 오락실 스타일로 UI 개편 (2px 보더, '플레이하기' 버튼, 'NEW 뇌나이' 바로가기 등)

### Chapter 5 (2026-11-27) — 뇌 나이 측정기 3라운드 이후 멈춤 버그 수정
- `src/tests/brain-age/BrainAgeGame.tsx`: 스트룹 라운드(`stroop-play`) 종료 시 `useEffect` cleanup이 `clearTimers()`를 호출하여 다음 라운드로 넘어가는 `setTimeout`까지 지워버리던 버그 수정 (`clearInterval`만 개별 정리하도록 분리)

### Chapter 4 (2026-11-27) — 전체 UI 아이콘을 세련된 SVG(`lucide-react`)로 전면 교체
- **디자인 규칙 확정**: 윈도우 기본 이모지 대신 `lucide-react` 기반 벡터 아이콘 사용
- `src/components/TestIcon.tsx` 공통 아이콘 컴포넌트 추가
- 헤더, 푸터, 메인 히어로, 카테고리 탭, 테스트 카드(HOT/NEW 뱃지), 결과 카드, 인스타 스토리 카드, 시각 기억력 게임, 뇌 나이 측정기, 소개/문의/개인정보 페이지까지 전체 UI 이모지 제거 및 SVG 아이콘 적용 완료

### Chapter 3 (2026-11-27) — 2호 테스트 '스마트폰 도파민 & 실제 뇌 나이 측정기' 추가
- `src/data/tests.ts`에 `brain-age` 테스트 등록 (`isNew: true`, 카테고리 `brain`)
- `src/components/ResultCard.tsx` 확장: `customScoreDisplay`, `customShareText` 옵션 추가 (기존 테스트 100% 호환)
- `src/tests/brain-age/BrainAgeGame.tsx` 구현:
  - 총 5라운드 진행 (1~2R 0.8초 6자리 숫자 기억, 3~4R 2초 스트룹 O/X 판별, 5R 초록색 반응속도 측정)
  - 종합 점수 기반 18~64세 뇌 나이 산출 및 등급/팩폭 코멘트, 커스텀 공유 문구 적용
- `src/tests/brain-age/SEOContent.tsx` 작성 (1,200자+ 과학적 원리, 기준표, 도파민 디톡스 팁)
- `src/app/test/[slug]/page.tsx` 레지스트리에 `brain-age` 등록 완료

### Chapter 2 (2026-11-27) — 시각 기억력 테스트 격자 전환 오류 수정
- Vercel 배포 주소 확인: `https://brainpick-six.vercel.app`
- `src/tests/visual-memory/VisualMemoryGame.tsx` 버그 수정:
  - 레벨 클리어 순간 다음 레벨 숫자를 먼저 올려버려 격자(3×3→4×4 등)가 미리 넓어지며 이전 타일 색상이 잘못 남아 보이던 오류 수정 (`startLevel` 내부에서 레벨 갱신 + 그리드 `key={level}` 적용)
  - 레벨업 알림 텍스트로 인해 격자가 위아래로 덜컹거리던 레이아웃 밀림 현상 해결 (고정 높이 상태 표시줄)
  - 같은 오답 타일 중복 클릭 감점 방지(`wrongTiles` 관리) 및 타이머 중복 실행 방지

### Chapter 1 (2026-11-27) — 초기 플랫폼 구축 및 1호 테스트 배포
- Next.js 16 + TypeScript + Tailwind CSS 기반 `brainpick` 플랫폼 구축
- 중앙 테스트 관리(`src/data/tests.ts`), 메인 허브(`/`) 카테고리 필터(전체, 두뇌·기억력, 감각·반응속도, 소비·성향 진단) 구현
- 개별 테스트 공통 레이아웃(`/test/[slug]`) 및 상단(90px)·중단(250px) 애드센스 예약 공간, 추천 테스트 꼬리 물기 구현
- 공통 결과 카드(`ResultCard.tsx`): `html-to-image` 기반 9:16 인스타 스토리 PNG 저장, 스레드·카톡 공유 문구 클립보드 복사 및 토스트 알림 구현
- 1호 샘플 테스트 **시각 기억력 테스트 (`visual-memory`)** 구현 (3×3 → 7×7 확장, 목숨 3개, 등급 체계, 1,200자+ SEO 가이드 포함)
- 애드센스 승인 필수 페이지 3종(`/about`, `/contact`, `/privacy`) 및 푸터 구현
- GitHub 새 저장소(`honesticoofficial-sketch/brainpick`) 생성 및 Vercel 배포 완료

---

## 💻 개발 환경 참고 (초기화 후 재시작 시 AI 참고용)
- 사용자 OS: Windows (재부팅 시 로컬 환경이 초기화될 수 있음)
- 로컬에 Node.js나 `git`이 없을 수 있으므로, 필요 시 Node.js 포터블(`v20.18.0` 등)을 설치하거나 GitHub REST API(`https://api.github.com/repos/honesticoofficial-sketch/brainpick/...`)를 통해 파일을 읽고 푸시할 수 있습니다.
- 세부 인수인계 내역은 `PROJECT_MEMORY.md` 파일을 함께 참고하세요.
