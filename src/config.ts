export const GAME = {
  width: 1200,
  height: 770,
  maxPlayers: 6,
  difficulty: {
    하: { speed: 0.8, interval: 1.3 },
    중: { speed: 1, interval: 1 },
    상: { speed: 1.25, interval: 0.7 },
  },
  quakeInterval: 18000,
  quakeDelay: 4000,
  quakeWarning: 2500,
  quakeDuration: 2500,
  quakeHalfWidth: 96,
  stormInterval: 18000,
  stormWarning: 3000,
  stormDuration: 6000,
  stormRadius: 205,
  stormSpeed: 0.5,
  towerHealth: 100,
  towerRadius: 44,
  playerSpeed: 248,
  playerMargin: 23,
  bombFuse: 1500,
  bombCooldown: 1050,
  bombRadius: 151,
  upgrades: {
    radius: { label: '폭발 반경', limit: 0.8 },
    cooldown: { label: '설치 대기', limit: -0.6 },
    speed: { label: '이동 속도', limit: 0.6 },
  },
  halfBonusRank: 5,
  waveDuration: 18_000,
  firstSpawn: 600,
  spawnInterval: 930,
  minSpawnInterval: 165,
  spawnAcceleration: 115,
  firstSpeed: 53,
  speedPerWave: 10,
  maxSpeed: 174,
  towerDamage: 4,
  maxEnemies: 50,
  tickRate: 30,
  snapshotRate: 20,
} as const;

export const COLORS = ['#62dfd0', '#ff91a9', '#fbd183', '#b8a4ff', '#76bbff', '#b0ed73'];
export const CENTER = { x: GAME.width / 2, y: GAME.height / 2 };

export type Point = { x: number; y: number };
export type Phase = 'lobby' | 'playing' | 'ended';
export type Upgrade = keyof typeof GAME.upgrades;
export const upgradeKeys = Object.keys(GAME.upgrades) as Upgrade[];
export type Player = Point & {
  level: number;
  upgrades: Record<Upgrade, number>;
  id: string; name: string; color: string; kills: number; facing: number; readyAt: number;
};
export function availablePoints(player: Player) {
  return player.level - 1 - player.upgrades.radius - player.upgrades.cooldown - player.upgrades.speed;
}

// Diminishing gains keep long sessions playable without a hard level cap.
export function multiplier(key: Upgrade, rank: number) {
  return 1 + GAME.upgrades[key].limit * rank / (GAME.halfBonusRank + rank);
}

export type Enemy = Point & { id: number; variant: number; speed: number };
export type Bomb = Point & { id: number; owner: string; radius: number; detonatesAt: number };
export type Input = Point & { bomb: boolean };
export type Effect = Point & { radius: number; kind: 'blast' | 'hit'; victims: Point[] };
export type Storm = Point & { warning: boolean };
export type Difficulty = keyof typeof GAME.difficulty;
export type Quake = { vertical: boolean; warning: boolean };
export function onFault(player: Point, quake?: Quake) {
  if (!quake || quake.warning) return false;
  const offset = quake.vertical ? player.x - CENTER.x : player.y - CENTER.y;
  return Math.abs(offset) <= GAME.quakeHalfWidth;
}

export type Snapshot = {
  captain?: string;
  difficulty: Difficulty;
  quakesEnabled: boolean;
  quake?: Quake;
  stormsEnabled: boolean;
  storm?: Storm;
  phase: Phase; now: number; elapsed: number; wave: number; hp: number;
  players: Player[]; departed: Player[]; enemies: Enemy[]; bombs: Bomb[];
};
export type Reply = (result: { ok: boolean; message?: string }) => void;
export type ChatMessage = Pick<Player, 'name' | 'color'> & { text: string };
export interface ClientEvents {
  upgrade: (key: Upgrade, points: number) => void;
  difficulty: (level: Difficulty) => void;
  quakes: (enabled: boolean) => void;
  storms: (enabled: boolean) => void;
  chat: (text: string) => void;
  join: (name: string, reply: Reply) => void;
  start: () => void;
  lobby: () => void;
  input: (input: Input) => void;
}
export interface ServerEvents {
  chat: (message: ChatMessage) => void;
  state: (snapshot: Snapshot) => void;
  effect: (effect: Effect) => void;
}
