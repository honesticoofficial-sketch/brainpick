export type Category = 'brain' | 'sense' | 'personality';

export interface TestInfo {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: Category;
  icon: string; // Lucide icon key (e.g. 'brain', 'smartphone', 'zap', 'compass')
  isNew?: boolean;
  isHot?: boolean;
}

export const categories = [
  { key: 'all', label: '전체', icon: 'grid' },
  { key: 'brain', label: '두뇌·기억력', icon: 'brain' },
  { key: 'sense', label: '감각·반응속도', icon: 'zap' },
  { key: 'personality', label: '소비·성향 진단', icon: 'compass' },
] as const;

// ✅ 여기에 항목만 추가하면 메인 페이지와 추천 영역에 자동 반영됩니다!
// ⚠️ UI에는 기본 이모지 대신 TestIcon 아이콘 키('brain', 'smartphone', 'zap', 'compass' 등)를 사용하세요.
export const tests: TestInfo[] = [
  {
    id: 'visual-memory',
    slug: 'visual-memory',
    title: '시각 기억력 테스트',
    description: '반짝이는 타일을 기억하세요! 당신의 시각 기억력은 몇 단계까지?',
    category: 'brain',
    icon: 'brain',
    isHot: true,
  },
  {
    id: 'brain-age',
    slug: 'brain-age',
    title: '스마트폰 도파민 & 실제 뇌 나이 측정기',
    description: '3초 순간 기억력과 반응속도로 측정하는 내 진짜 뇌 나이',
    category: 'brain',
    icon: 'smartphone',
    isNew: true,
  },
  {
    id: 'sudoku',
    slug: 'sudoku',
    title: '클래식 스도쿠 (두뇌 논리 퍼즐)',
    description: '빈칸을 채워 논리력과 집중력을 테스트하는 클래식 9x9 스도쿠',
    category: 'brain',
    icon: 'grid',
    isNew: true,
  },
  {
    id: 'connections',
    slug: 'connections',
    title: '한국어 커넥션즈 (단어 연상 추리)',
    description: '16개 단어 중 공통 주제를 가진 4개씩 4그룹을 찾는 데일리 단어 추리 게임',
    category: 'brain',
    icon: 'layers',
    isNew: true,
  },
  {
    id: 'brain-merge',
    slug: 'brain-merge',
    title: '브레인 머지 (두뇌 진화 수박게임)',
    description: '같은 단계 아이템을 합쳐 11단계 슈퍼 브레인을 완성하는 물리 퍼즐',
    category: 'brain',
    icon: 'cpu',
    isNew: true,
  },
  {
    id: 'random-life',
    slug: 'random-life',
    title: '랜덤 인생 시뮬레이션',
    description: '출생 국가부터 60세+ 묘비명까지, 선택과 확률로 써 내려가는 내 평행우주 인생',
    category: 'personality',
    icon: 'compass',
    isNew: true,
  },
  {
    id: 'color-sense',
    slug: 'color-sense',
    title: '절대 색감 테스트',
    description: '30초 안에 혼자만 색이 미세하게 다른 타일 1칸을 찾아내는 시각 감각 테스트',
    category: 'sense',
    icon: 'eye',
    isNew: true,
  },
  {
    id: 'pirate-survival',
    slug: 'pirate-survival',
    title: '해적으로 살아남기',
    description: '조선 남해안부터 카리브해까지! 실제 세계사 속 바다에서 살아남는 확률 생존 게임',
    category: 'personality',
    icon: 'anchor',
    isNew: true,
  },
  {
    id: 'number-baseball',
    slug: 'number-baseball',
    title: '숫자 야구 (Bulls & Cows)',
    description: '스트라이크와 볼 단서로 숨겨진 암호를 해독하는 데일리·무한 두뇌 추리 게임',
    category: 'brain',
    icon: 'hash',
    isNew: true,
  },
  {
    id: 'last-frequency',
    slug: 'last-frequency',
    title: '마지막 주파수 (Last Frequency)',
    description: '핵전쟁 폐허 속 끊어진 가족의 목소리를 라디오 주파수로 추적하는 목탄화 생존 전략 게임',
    category: 'personality',
    icon: 'radio',
    isNew: true,
  },
];
