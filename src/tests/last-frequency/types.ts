export type ProtagonistId = 'father' | 'mother' | 'son';
export type ShelterId = 'apartment' | 'villa' | 'house';
export type ScavengeLocationId = 'mart' | 'hardware' | 'clinic' | 'station' | 'subway_lab';

export type GamePhase =
  | 'title'
  | 'prologue'
  | 'protagonist_select'
  | 'shelter_select'
  | 'day'
  | 'day_report'
  | 'night_prep'
  | 'scavenge'
  | 'scavenge_report'
  | 'ending';

export type InventoryItemId =
  | 'canned_food'
  | 'water'
  | 'wood'
  | 'nails'
  | 'battery'
  | 'fuel'
  | 'spark_plug'
  | 'parts'
  | 'bandages'
  | 'antibiotics'
  | 'antiseptic'
  | 'painkillers'
  | 'radio_parts'
  | 'flashlight'
  | 'gas_mask'
  | 'lighter'
  | 'broken_glass'
  | 'wire';

export type InventoryMap = Record<InventoryItemId, number>;

export type BodyType =
  | 'adult_male'
  | 'adult_female'
  | 'teen_male'
  | 'child_female'
  | 'injured_female';

export type CharacterAnimState =
  | 'idle'
  | 'walk'
  | 'climb'
  | 'sit_fire'
  | 'work'
  | 'lying'
  | 'sneak';

export type DayTaskType =
  | 'idle'
  | 'rest'
  | 'tend_fire'
  | 'cook'
  | 'repair_window'
  | 'repair_bed'
  | 'craft_trap'
  | 'clear_rubble'
  | 'repair_generator'
  | 'care_family';

export interface CharacterMember {
  id: string;
  name: string;
  roleLabel: string;
  bodyType: BodyType;
  isMainControl: boolean;
  canWork: boolean;
  hp: number; // 0~100
  hunger: number; // 0~100 (100=포만)
  thirst: number; // 0~100 (100=충분)
  warmth: number; // 0~100 (100=따뜻)
  energy: number; // 0~100 (100=활력)
  mental: number; // 0~100 (100=안정)
  illness: number; // 0~100 (0=건강, 70+=위독)
  wound: number; // 0~100 (0=무상처)
  recoveryProgress?: number; // 중상 입은 엄마 완치율 (0~100)
  assignedTask: DayTaskType;
  floor: number;
  x: number; // 0~1 normalized within building width
  facing: 1 | -1;
  animState: CharacterAnimState;
}

export interface ShelterFurnitureNode {
  id: string;
  floor: number;
  x: number;
  label: string;
  kind: 'wardrobe' | 'table' | 'bookshelf' | 'shelf';
  salvaged: boolean;
  yields: Partial<InventoryMap>;
}

export interface ActiveWorkState {
  id: string;
  label: string;
  floor: number;
  x: number;
  progress: number; // 0 ~ 100
  durationSec: number;
  kind: 'shelter_work' | 'salvage' | 'scavenge_search';
  targetId?: string;
}

export interface ShelterFacilities {
  campfireLit: boolean;
  campfireFuel: number; // 0~100
  windowsRepaired: boolean[]; // 창문별 보수 여부
  bedLevel: number; // 0(바닥), 1(기본 매트), 2(보강 침대)
  generatorState: 'none' | 'broken' | 'repaired';
  generatorFuel: number; // 0~100
  generatorRunning: boolean;
  generatorSoundproofed: boolean;
  traps: {
    glass: boolean;
    wire: boolean;
    nailBoard: boolean;
  };
  rubbleCleared: number;
  rubbleTotal: number;
  furnitureNodes: ShelterFurnitureNode[];
  radioBattery: number; // 0~100
  radioUpgraded: boolean;
}

export interface FrequencyClue {
  id: string;
  freq: number; // e.g. 93.7
  title: string;
  clueText: string;
  stage: number; // 1~4
  received: boolean;
  unlocksLocation?: ScavengeLocationId;
  receivedDay?: number;
}

export interface DecoyFrequency {
  id: string;
  freq: number;
  title: string;
  message: string;
  isRaiderBait: boolean;
  heard: boolean;
}

export interface FrequencyState {
  scenarioName: string;
  familyDestination: string;
  realClues: FrequencyClue[];
  decoys: DecoyFrequency[];
  currentDialMhz: number; // 88.5 ~ 108.0
  cluesFound: number;
  hesitationCount: number;
  ignoredRadioDays: number;
  mutantQuestStage: number; // 0:미발견, 1:지하철단서, 2:연구소진입, 3:진실해금
  airdropLocation: ScavengeLocationId | null;
}

export interface DailyReportSummary {
  day: number;
  foodConsumed: number;
  waterConsumed: number;
  lightLeakRisk: number; // 0~100
  tempNote: string;
  highlights: string[];
}

export interface ScavengeReportSummary {
  day: number;
  locationId: ScavengeLocationId;
  locationName: string;
  looted: Partial<InventoryMap>;
  noisePeak: number;
  raidOccurred: boolean;
  raidOutcome: string;
  trapTriggered: string | null;
  highlights: string[];
}

export type EndingId =
  | 'true_freq'
  | 'sad_01mhz'
  | 'dark_guardian'
  | 'silent_survival'
  | 'hidden_abyss'
  | 'death_starvation'
  | 'death_raid'
  | 'death_sepsis'
  | 'death_hypothermia'
  | 'death_radiation'
  | 'death_mental';

export interface ActiveEventModal {
  id: string;
  kind: 'airdrop' | 'visitor' | 'daughter_fever' | 'mutant_clue' | 'rescue_choice' | 'survivor';
  title: string;
  subtitle: string;
  description: string;
  peepholeHint?: string;
  peeped?: boolean;
  choices: {
    id: string;
    label: string;
    hint: string;
    riskLabel?: string;
  }[];
}

export interface ScavengeNode {
  id: string;
  floor: number;
  x: number;
  label: string;
  searched: boolean;
  locked?: boolean;
  possibleLoot: InventoryItemId[];
  isClueNode?: boolean;
  isMutantLoreNode?: boolean;
}

export interface ScavengeEnemy {
  id: string;
  kind: 'raider' | 'survivor' | 'mutant';
  name: string;
  floor: number;
  x: number;
  dir: 1 | -1;
  hp: number;
  maxHp: number;
  hostile: boolean;
  resolved: boolean;
}

export interface ScavengeSession {
  locationId: ScavengeLocationId;
  scavengerId: string;
  guardId: string | null;
  bagCapacity: number;
  bag: Partial<InventoryMap>;
  timeLeft: number;
  maxTime: number;
  noise: number; // 0~100
  flashlightOn: boolean;
  gasMaskOn: boolean;
  playerFloor: number;
  playerX: number;
  playerFacing: 1 | -1;
  playerAnim: CharacterAnimState;
  nodes: ScavengeNode[];
  enemies: ScavengeEnemy[];
  logs: string[];
  aborted: boolean;
}

export interface GameState {
  version: number;
  day: number;
  phase: GamePhase;
  protagonistId: ProtagonistId;
  shelterId: ShelterId;
  dayActionsLeft: number;
  maxDayActions: number;
  members: CharacterMember[];
  inventory: InventoryMap;
  facilities: ShelterFacilities;
  frequency: FrequencyState;
  karma: number; // -100 ~ +100
  violentActs: number;
  helpedCount: number;
  unlockedLocations: ScavengeLocationId[];
  lastDayReport: DailyReportSummary | null;
  lastScavengeReport: ScavengeReportSummary | null;
  activeEvent: ActiveEventModal | null;
  activeScavenge: ScavengeSession | null;
  endingId: EndingId | null;
  endingSummary: string;
  logs: string[];
  unlockedEndings: EndingId[];
  updatedAt: number;
}
