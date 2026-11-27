'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Brain, Heart, Play, Sparkles, Eye, Target } from 'lucide-react';
import ResultCard from '@/components/ResultCard';

type GameState = 'idle' | 'showing' | 'playing' | 'levelup' | 'gameover';

interface LevelConfig {
  gridSize: number;
  tileCount: number;
}

function getLevelConfig(level: number): LevelConfig {
  const configs: LevelConfig[] = [
    { gridSize: 3, tileCount: 3 },   // Level 1
    { gridSize: 3, tileCount: 4 },   // Level 2
    { gridSize: 4, tileCount: 4 },   // Level 3
    { gridSize: 4, tileCount: 5 },   // Level 4
    { gridSize: 4, tileCount: 6 },   // Level 5
    { gridSize: 5, tileCount: 6 },   // Level 6
    { gridSize: 5, tileCount: 7 },   // Level 7
    { gridSize: 5, tileCount: 8 },   // Level 8
    { gridSize: 6, tileCount: 8 },   // Level 9
    { gridSize: 6, tileCount: 9 },   // Level 10
    { gridSize: 6, tileCount: 10 },  // Level 11
    { gridSize: 7, tileCount: 10 },  // Level 12
    { gridSize: 7, tileCount: 11 },  // Level 13
    { gridSize: 7, tileCount: 12 },  // Level 14
  ];
  if (level <= configs.length) return configs[level - 1];
  return { gridSize: 7, tileCount: Math.min(12 + (level - configs.length), 20) };
}

function getGrade(level: number) {
  if (level <= 0)
    return { grade: '도전!', percentile: 90, comment: '다시 해보면 분명 더 잘할 거예요!', icon: 'alert' };
  if (level <= 2)
    return { grade: '초보', percentile: 70, comment: '아직 뇌가 준비운동 중이에요', icon: 'sparkles' };
  if (level <= 4)
    return { grade: '평균', percentile: 50, comment: '나쁘지 않아요! 보통 사람 수준이에요', icon: 'target' };
  if (level <= 6)
    return { grade: '우수', percentile: 25, comment: '꽤 좋은 기억력! 일상에서 꽤 꼼꼼하신 편이네요', icon: 'award' };
  if (level <= 8)
    return { grade: '최상위', percentile: 10, comment: '뇌가 SSD급! 주변에서 기억력 좋다는 말 듣죠?', icon: 'trophy' };
  if (level <= 10)
    return { grade: '천재', percentile: 3, comment: '혹시 사진기억(포토그래픽 메모리) 보유자?', icon: 'brain' };
  return { grade: '초인', percentile: 1, comment: '인간이 맞으신가요...? 최상위 1% 두뇌!', icon: 'zap' };
}

function generateRandomTiles(total: number, count: number): Set<number> {
  const tiles = new Set<number>();
  while (tiles.size < count) {
    tiles.add(Math.floor(Math.random() * total));
  }
  return tiles;
}

export default function VisualMemoryGame() {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [activeTiles, setActiveTiles] = useState<Set<number>>(new Set());
  const [selectedTiles, setSelectedTiles] = useState<Set<number>>(new Set());
  const [wrongTiles, setWrongTiles] = useState<Set<number>>(new Set());
  const [shakingTile, setShakingTile] = useState<number | null>(null);
  const [lostLife, setLostLife] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const config = getLevelConfig(level);
  const totalTiles = config.gridSize * config.gridSize;

  const clearPendingTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimeout();
  }, [clearPendingTimeout]);

  const startLevel = useCallback(
    (lvl: number) => {
      clearPendingTimeout();
      const cfg = getLevelConfig(lvl);
      const total = cfg.gridSize * cfg.gridSize;
      const tiles = generateRandomTiles(total, cfg.tileCount);

      setLevel(lvl);
      setActiveTiles(tiles);
      setSelectedTiles(new Set());
      setWrongTiles(new Set());
      setShakingTile(null);
      setLostLife(false);
      setGameState('showing');

      const showDuration = 1200 + cfg.tileCount * 120;
      timeoutRef.current = setTimeout(() => {
        setGameState('playing');
      }, showDuration);
    },
    [clearPendingTimeout]
  );

  const startGame = useCallback(() => {
    setLives(3);
    startLevel(1);
  }, [startLevel]);

  const handleTileClick = useCallback(
    (index: number) => {
      if (gameState !== 'playing') return;
      if (selectedTiles.has(index) || wrongTiles.has(index)) return;
      if (shakingTile !== null) return;

      if (activeTiles.has(index)) {
        const newSelected = new Set(selectedTiles);
        newSelected.add(index);
        setSelectedTiles(newSelected);

        if (newSelected.size === activeTiles.size) {
          clearPendingTimeout();
          setGameState('levelup');
          const nextLevel = level + 1;
          timeoutRef.current = setTimeout(() => {
            startLevel(nextLevel);
          }, 850);
        }
      } else {
        clearPendingTimeout();
        const newWrong = new Set(wrongTiles);
        newWrong.add(index);
        setWrongTiles(newWrong);
        setShakingTile(index);
        setLostLife(true);

        const newLives = lives - 1;
        setLives(newLives);

        if (newLives <= 0) {
          timeoutRef.current = setTimeout(() => {
            setGameState('gameover');
          }, 650);
        } else {
          timeoutRef.current = setTimeout(() => {
            setShakingTile(null);
            setLostLife(false);
          }, 420);
        }
      }
    },
    [
      gameState,
      selectedTiles,
      wrongTiles,
      activeTiles,
      level,
      lives,
      startLevel,
      shakingTile,
      clearPendingTimeout,
    ]
  );

  // ===== 게임 오버 → 결과 카드 =====
  if (gameState === 'gameover') {
    const finalLevel = level - 1;
    const gradeInfo = getGrade(finalLevel);
    return (
      <ResultCard
        result={{
          testTitle: '시각 기억력 테스트',
          testSlug: 'visual-memory',
          score: finalLevel,
          grade: gradeInfo.grade,
          percentile: gradeInfo.percentile,
          comment: gradeInfo.comment,
          gradeEmoji: gradeInfo.icon,
          scoreLabel: '레벨',
        }}
        onRetry={() => {
          clearPendingTimeout();
          setGameState('idle');
        }}
      />
    );
  }

  // ===== 시작 화면 =====
  if (gameState === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center py-12 sm:py-16 animate-fade-in-up">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center mb-6 shadow-lg shadow-indigo-200 animate-float">
          <Brain className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-slate-700 mb-3">시각 기억력 테스트</h2>
        <div className="text-slate-500 text-sm text-center mb-8 max-w-xs leading-relaxed space-y-1">
          <p>반짝이는 타일의 위치를 기억한 뒤</p>
          <p>같은 타일을 클릭하세요!</p>
          <p className="text-xs text-slate-400 mt-2 flex items-center justify-center gap-1">
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            목숨 3개를 모두 잃으면 종료됩니다
          </p>
        </div>
        <button
          onClick={startGame}
          className="inline-flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold text-lg shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-200 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          시작하기
        </button>
      </div>
    );
  }

  // ===== 게임 진행 화면 =====
  const gridMaxWidth = 380;
  const tileRadiusClass =
    config.gridSize >= 6
      ? 'rounded-lg'
      : config.gridSize >= 5
      ? 'rounded-xl'
      : 'rounded-xl sm:rounded-2xl';
  const gridGapClass = config.gridSize >= 6 ? 'gap-1.5' : 'gap-2';

  return (
    <div className="flex flex-col items-center py-4">
      {/* 상태바: 목숨 + 레벨 */}
      <div
        className="flex items-center justify-between w-full px-1 mb-3"
        style={{ maxWidth: gridMaxWidth }}
      >
        <div className="flex items-center gap-1.5">
          {Array.from({ length: 3 }).map((_, i) => {
            const alive = i < lives;
            return (
              <Heart
                key={i}
                className={`w-5 h-5 transition-all duration-300 ${
                  alive
                    ? 'text-rose-500 fill-rose-500'
                    : 'text-slate-200 fill-slate-200'
                } ${i === lives && lostLife ? 'animate-heart-pop' : ''}`}
              />
            );
          })}
        </div>
        <div className="bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-bold border border-indigo-100">
          레벨 {level}
        </div>
      </div>

      {/* 고정 높이 상태 메시지 (화면 덜컹거림 방지) */}
      <div className="h-7 flex items-center justify-center mb-2">
        {gameState === 'levelup' ? (
          <span className="inline-flex items-center gap-1.5 text-indigo-600 font-bold text-base animate-scale-in">
            <Sparkles className="w-4 h-4" />
            레벨 {level} 클리어!
          </span>
        ) : gameState === 'showing' ? (
          <span className="inline-flex items-center gap-1.5 text-indigo-500 font-medium text-xs">
            <Eye className="w-3.5 h-3.5" />
            타일 위치를 기억하세요...
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-slate-400 text-xs">
            <Target className="w-3.5 h-3.5" />
            {activeTiles.size - selectedTiles.size}개 남음
          </span>
        )}
      </div>

      {/* 게임 그리드 */}
      <div
        key={level}
        className={`grid ${gridGapClass} p-3 bg-slate-100/80 rounded-2xl backdrop-blur-sm mx-auto`}
        style={{
          gridTemplateColumns: `repeat(${config.gridSize}, 1fr)`,
          maxWidth: gridMaxWidth,
          width: '100%',
        }}
      >
        {Array.from({ length: totalTiles }).map((_, index) => {
          const isActive = activeTiles.has(index);
          const isSelected = selectedTiles.has(index);
          const isWrong = wrongTiles.has(index);
          const isShaking = shakingTile === index;
          const isShowing = gameState === 'showing' && isActive;

          let tileClasses = 'bg-slate-200/80 hover:bg-slate-300/80';
          if (isShowing) {
            tileClasses = 'bg-indigo-500 shadow-lg shadow-indigo-300/50 animate-pulse-glow';
          } else if (isSelected) {
            tileClasses = 'bg-emerald-500 shadow-md shadow-emerald-200 animate-tile-reveal';
          } else if (isWrong) {
            tileClasses = `bg-rose-400/90 shadow-md shadow-rose-200 ${
              isShaking ? 'animate-shake' : 'opacity-70'
            }`;
          }

          const isClickable = gameState === 'playing' && !isSelected && !isWrong;

          return (
            <button
              key={index}
              type="button"
              onClick={() => handleTileClick(index)}
              disabled={!isClickable}
              className={`aspect-square ${tileRadiusClass} transition-all duration-200 ${tileClasses} ${
                isClickable ? 'cursor-pointer active:scale-90' : 'cursor-default'
              }`}
              aria-label={`타일 ${index + 1}`}
            />
          );
        })}
      </div>
    </div>
  );
}
