export const GAME = {
  width: 1200,
  height: 770,
  maxPlayers: 4,
  towerHealth: 100,
  towerRadius: 44,
  playerSpeed: 248,
  playerMargin: 23,
  bombFuse: 1500,
  bombCooldown: 1050,
  bombRadius: 151,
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

export const COLORS = ['#62dfd0', '#ff91a9', '#fbd183', '#b8a4ff'];
export const CENTER = { x: GAME.width / 2, y: GAME.height / 2 };

export type Point = { x: number; y: number };
export type Phase = 'lobby' | 'playing' | 'ended';
export type Player = Point & {
  id: string; name: string; color: string; kills: number; facing: number; readyAt: number;
};
export type Enemy = Point & { id: number; variant: number; speed: number };
export type Bomb = Point & { id: number; owner: string; detonatesAt: number };
export type Input = Point & { bomb: boolean };
export type Effect = Point & { kind: 'blast' | 'hit'; victims: Point[] };
export type Snapshot = {
  phase: Phase; now: number; elapsed: number; wave: number; hp: number;
  players: Player[]; departed: Player[]; enemies: Enemy[]; bombs: Bomb[];
};
export type Reply = (result: { ok: boolean; message?: string }) => void;
export interface ClientEvents {
  join: (name: string, reply: Reply) => void;
  start: () => void;
  lobby: () => void;
  input: (input: Input) => void;
}
export interface ServerEvents {
  state: (snapshot: Snapshot) => void;
  effect: (effect: Effect) => void;
}
