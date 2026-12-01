import type { EndingId, GameState } from './types';

const SAVE_STORAGE_KEY = 'brainpick_last_frequency_save_v1';
const ENDINGS_STORAGE_KEY = 'brainpick_last_frequency_endings_v1';

/**
 * 현재 게임 상태를 저장합니다.
 * 추후 로그인 회원 DB 연동 시 이 함수 내부만 API 호출(POST /api/saves)로 교체하면 됩니다.
 */
export function saveGameData(state: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: GameState = {
      ...state,
      // 실시간 수색 세션 중 이탈 시에도 안전하게 복원 가능하도록 그대로 직렬화
      updatedAt: Date.now(),
    };
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // storage quota 초과 등 무시
  }
}

/**
 * 저장된 단일 gameState JSON 객체를 불러옵니다.
 * 추후 로그인 회원 DB 연동 시 이 함수 내부만 API 호출(GET /api/saves)로 교체하면 됩니다.
 */
export function loadGameData(): GameState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || typeof parsed !== 'object' || !parsed.protagonistId || !parsed.shelterId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSaveGameData(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadUnlockedEndings(): EndingId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ENDINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as EndingId[]) : [];
  } catch {
    return [];
  }
}

export function recordUnlockedEnding(endingId: EndingId): EndingId[] {
  const prev = loadUnlockedEndings();
  if (prev.includes(endingId)) return prev;
  const next = [...prev, endingId];
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ENDINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}
