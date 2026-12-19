import { availablePoints, multiplier, upgradeKeys, type Upgrade, onFault, CENTER, COLORS, GAME, type Bomb, type Difficulty, type Effect, type Enemy, type Input, type Phase, type Player, type Snapshot } from './config';

const idle: Input = { x: 0, y: 0, bomb: false };

export class Match {
  get captain() {
    return this.players.keys().next().value;
  }

  difficulty: Difficulty = '중';
  quakesEnabled = false;
  private quake?: Snapshot['quake'];
  stormsEnabled = false;
  private storm?: Snapshot['storm'];
  phase: Phase = 'lobby';
  players = new Map<string, Player>();
  private departed: Player[] = [];
  private inputs = new Map<string, Input>();
  private enemies: Enemy[] = [];
  private bombs: Bomb[] = [];
  private hp: number = GAME.towerHealth;
  private elapsed = 0;
  private wave = 1;
  private lastTick = 0;
  private startedAt = 0;
  private nextSpawn = 0;
  private nextId = 0;

  join(id: string, name: string) {
    if (this.players.has(id)) return true;
    if (this.players.size >= GAME.maxPlayers) return false;
    const previous = this.departed.findIndex(player => player.name === name);
    const returning = previous < 0 ? undefined : this.departed.splice(previous, 1)[0];
    const color = COLORS.find(candidate => ![...this.players.values()].some(player => player.color === candidate))!;
    const angle = COLORS.indexOf(color) * 2 * Math.PI / GAME.maxPlayers + Math.PI / 6;
    this.players.set(id, {
      id, name, color, kills: returning?.kills ?? 0,
      level: returning?.level ?? 1,
      upgrades: returning?.upgrades ?? { radius: 0, cooldown: 0, speed: 0 },
      readyAt: 0, facing: 1,
      x: CENTER.x + Math.cos(angle) * 101, y: CENTER.y + Math.sin(angle) * 101,
    });
    return true;
  }

  leave(id: string) {
    const player = this.players.get(id);
    if (player && this.phase !== 'lobby') this.departed.push(player);
    this.players.delete(id);
    this.inputs.delete(id);
    this.bombs = this.bombs.filter(bomb => bomb.owner !== id);
    if (this.players.size === 0) {
      this.difficulty = '중';
      this.quakesEnabled = false;
      this.stormsEnabled = false;
      this.lobby();
    }
  }

  lobby() {
    this.phase = 'lobby';
    this.reset();
  }

  private reset() {
    this.quake = undefined;
    this.storm = undefined;
    this.hp = GAME.towerHealth;
    this.elapsed = 0;
    this.wave = 1;
    this.inputs.clear();
    this.departed = [];
    this.enemies = [];
    this.bombs = [];
    for (const player of this.players.values()) {
      const angle = COLORS.indexOf(player.color) * 2 * Math.PI / GAME.maxPlayers + Math.PI / 6;
      Object.assign(player, {
        kills: 0, readyAt: 0, facing: 1,
        x: CENTER.x + Math.cos(angle) * 101, y: CENTER.y + Math.sin(angle) * 101,
      });
    }
  }

  start(now: number) {
    if (this.phase === 'playing' || this.players.size === 0) return;
    this.reset();
    this.phase = 'playing';
    this.startedAt = this.lastTick = now;
    this.nextSpawn = now + GAME.firstSpawn;
  }

  upgrade(id: string, key: Upgrade, points: number) {
    const player = this.players.get(id);
    if (!player || !upgradeKeys.includes(key)) return;
    const available = availablePoints(player);
    if (available <= 0 || points !== available) return;
    player.upgrades[key]++;
  }

  input(id: string, input: Input) {
    if (this.phase !== 'playing' || !this.players.has(id)) return;
    this.inputs.set(id, input);
  }

  tick(now: number, emit: (effect: Effect) => void) {
    if (this.phase !== 'playing') return;
    const dt = Math.min(0.1, (now - this.lastTick) / 1000);
    this.lastTick = now;
    this.elapsed = now - this.startedAt;
    const level = GAME.difficulty[this.difficulty];
    const quakeTime = (this.elapsed - GAME.quakeDelay) % GAME.quakeInterval;
    this.quake = undefined;
    if (this.quakesEnabled && quakeTime >= 0 && quakeTime < GAME.quakeWarning + GAME.quakeDuration) {
      this.quake = {
        vertical: Math.floor((this.elapsed - GAME.quakeDelay) / GAME.quakeInterval) % 2 === 0,
        warning: quakeTime < GAME.quakeWarning,
      };
    }
    const cycle = this.elapsed % GAME.stormInterval;
    const untilEnd = GAME.stormInterval - cycle;
    if (this.stormsEnabled && untilEnd <= GAME.stormDuration + GAME.stormWarning) {
      const angle = Math.floor(this.elapsed / GAME.stormInterval) * Math.PI / 2;
      this.storm = {
        x: CENTER.x + Math.cos(angle) * GAME.stormRadius,
        y: CENTER.y + Math.sin(angle) * GAME.stormRadius,
        warning: untilEnd > GAME.stormDuration,
      };
    } else {
      this.storm = undefined;
    }
    this.wave = 1 + Math.floor(this.elapsed / GAME.waveDuration);
    for (const player of this.players.values()) {
      const { x, y, bomb } = this.inputs.get(player.id) ?? idle;
      const magnitude = Math.max(1, Math.hypot(x, y));
      const slowed = this.storm && !this.storm.warning &&
        Math.hypot(player.x - this.storm.x, player.y - this.storm.y) <= GAME.stormRadius;
      const speed = GAME.playerSpeed * multiplier('speed', player.upgrades.speed);
      const step = speed * dt / magnitude * (slowed ? GAME.stormSpeed : 1);
      player.x = Math.max(GAME.playerMargin, Math.min(GAME.width - GAME.playerMargin, player.x + x * step));
      player.y = Math.max(GAME.playerMargin, Math.min(GAME.height - GAME.playerMargin, player.y + y * step));
      if (x) player.facing = Math.sign(x);
      if (bomb && !onFault(player, this.quake) && now >= player.readyAt) {
        this.bombs.push({
          id: ++this.nextId, x: player.x, y: player.y, owner: player.id,
          radius: GAME.bombRadius * multiplier('radius', player.upgrades.radius),
          detonatesAt: now + GAME.bombFuse,
        });
        player.readyAt = now + GAME.bombCooldown * multiplier('cooldown', player.upgrades.cooldown);
      }
    }

    if (now >= this.nextSpawn) {
      const count = 1 + Math.floor((this.wave - 1) / 3);
      for (let i = 0; i < count && this.enemies.length < GAME.maxEnemies; i++) this.spawn();
      this.nextSpawn = now + Math.max(GAME.minSpawnInterval, GAME.spawnInterval - (this.wave - 1) * GAME.spawnAcceleration) * level.interval;
    }

    this.bombs = this.bombs.filter(bomb => {
      if (bomb.detonatesAt > now) return true;
      const victims = this.enemies.filter(enemy => Math.hypot(enemy.x - bomb.x, enemy.y - bomb.y) <= bomb.radius);
      const victimIds = new Set(victims.map(enemy => enemy.id));
      this.enemies = this.enemies.filter(enemy => !victimIds.has(enemy.id));
      const player = this.players.get(bomb.owner);
      if (player) player.kills += victims.length;
      emit({ kind: 'blast', radius: bomb.radius, x: bomb.x, y: bomb.y, victims });
      return false;
    });

    this.enemies = this.enemies.filter(enemy => {
      const dx = CENTER.x - enemy.x;
      const dy = CENTER.y - enemy.y;
      const distance = Math.hypot(dx, dy);
      const speed = Math.min(GAME.maxSpeed, GAME.firstSpeed + (this.wave - 1) * GAME.speedPerWave) * enemy.speed * level.speed;
      const step = speed * dt;
      if (distance <= GAME.towerRadius + step) {
        if (this.hp > 0) {
          this.hp = Math.max(0, this.hp - GAME.towerDamage);
          emit({ kind: 'hit', radius: 0, x: enemy.x, y: enemy.y, victims: [] });
        }
        return false;
      }
      enemy.x += dx * step / distance;
      enemy.y += dy * step / distance;
      return true;
    });
    if (this.hp === 0) {
      this.phase = 'ended';
      for (const player of this.players.values()) player.level++;
    }
  }

  private spawn() {
    const edge = Math.floor(Math.random() * 4);
    const position = 0.05 + Math.random() * 0.9;
    this.enemies.push({
      id: ++this.nextId,
      x: edge === 0 ? 4 : edge === 1 ? GAME.width - 4 : position * GAME.width,
      y: edge === 2 ? 4 : edge === 3 ? GAME.height - 4 : position * GAME.height,
      variant: Math.floor(Math.random() * 4),
      speed: 0.83 + Math.random() * 0.34,
    });
  }

  snapshot(now: number): Snapshot {
    return {
      captain: this.captain, difficulty: this.difficulty,
      quakesEnabled: this.quakesEnabled, quake: this.quake,
      stormsEnabled: this.stormsEnabled, storm: this.storm,
      now, phase: this.phase, elapsed: this.elapsed, wave: this.wave, hp: this.hp,
      players: [...this.players.values()], departed: this.departed, enemies: this.enemies, bombs: this.bombs,
    };
  }
}
