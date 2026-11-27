export type Category = 'brain' | 'sense' | 'personality';

export interface TestInfo {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: Category;
  icon: string;
  isNew?: boolean;
  isHot?: boolean;
}

export const categories = [
  { key: 'all', label: '전체' },
  { key: 'brain', label: '🧠 두뇌·기억력' },
  { key: 'sense', label: '⚡ 감각·반응속도' },
  { key: 'personality', label: '🔮 소비·성향 진단' },
] as const;

// ✅ 여기에 항목만 추가하면 메인 페이지와 추천 영역에 자동 반영됩니다!
export const tests: TestInfo[] = [
  {
    id: 'visual-memory',
    slug: 'visual-memory',
    title: '시각 기억력 테스트',
    description: '반짝이는 타일을 기억하세요! 당신의 시각 기억력은 몇 단계까지?',
    category: 'brain',
    icon: '🧠',
    isHot: true,
  },
  // 🔽 새 테스트 추가 예시:
  // {
  //   id: 'reaction-speed',
  //   slug: 'reaction-speed',
  //   title: '반응속도 테스트',
  //   description: '화면이 초록색으로 바뀌면 최대한 빠르게 클릭!',
  //   category: 'sense',
  //   icon: '⚡',
  //   isNew: true,
  // },
];
