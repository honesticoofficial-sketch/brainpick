# PROJECT_MEMORY.md — 브레인픽 (BrainPick) 인수인계 수첩

> 이 문서는 컴퓨터 초기화 또는 새 대화 세션에서도 작업을 끊김 없이 이어가기 위한 인수인계 기록입니다.  
> **절대 주의:** 공개 저장소이므로 GitHub 토큰이나 비밀번호 등 민감한 키는 이 파일에 적지 마세요.

---

## 1. 프로젝트 개요
- **서비스명**: 브레인픽 (BrainPick)
- **목적**: 지락실(jiraksil.com) 스타일의 미니 테스트·두뇌·성향 게임 무한 확장 플랫폼
- **사용자 성향**: 코딩 지식이 없는 비개발자 사장님. **항상 친절하고 쉬운 한국어**로 대화해야 함.
- **GitHub 저장소**: `https://github.com/honesticoofficial-sketch/brainpick` (branch: `main`)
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
