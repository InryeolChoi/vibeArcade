import { CENTER, COLORS, GAME, type Effect, type Point, type Snapshot } from './config';

const { width, height } = GAME;

function polygon(ctx: CanvasRenderingContext2D, color: string, ...coords: number[]) {
  ctx.beginPath();
  ctx.moveTo(coords[0], coords[1]);
  for (let i = 2; i < coords.length; i += 2) ctx.lineTo(coords[i], coords[i + 1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string | CanvasGradient) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function line(ctx: CanvasRenderingContext2D, color: string, size: number, ...coords: number[]) {
  ctx.beginPath();
  ctx.moveTo(coords[0], coords[1]);
  for (let i = 2; i < coords.length; i += 2) ctx.lineTo(coords[i], coords[i + 1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = size;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function pine(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, festive = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, 26, 3, 54, 12, '#10274462');
  polygon(ctx, '#405069', -8, 1, 8, 0, 6, -47, -7, -47);
  for (const [top, bottom, span] of [[-91, -9, 49], [-119, -40, 39], [-146, -74, 28]]) {
    polygon(ctx, '#193b51', 0, top, span, bottom, 20, bottom - 3, 0, bottom + 4, -22, bottom, -span, bottom - 5);
    polygon(ctx, '#285d68', 0, top, -span, bottom - 5, -15, bottom - 4, 0, bottom - 15);
    polygon(ctx, '#b7dce6', 0, top, span * .73, bottom - 13, 16, bottom - 17, 1, bottom - 12, -15, bottom - 22, -span * .61, bottom - 18);
    polygon(ctx, '#74aabb', 0, top + 1, span * .73, bottom - 13, 16, bottom - 17, 0, bottom - 13);
  }
  if (festive) {
    line(ctx, '#efdb9d88', 1.5, -18, -90, -1, -82, 17, -81);
    line(ctx, '#efdb9d88', 1.5, -31, -54, -12, -45, 9, -42, 28, -47);
    line(ctx, '#efdb9d88', 1.5, -40, -23, -18, -14, 8, -12, 36, -19);
    for (const [index, [bx, by]] of [[-18,-90], [-7,-84], [12,-81], [-31,-54], [-16,-47], [2,-43], [22,-45], [-38,-22], [-20,-15], [2,-12], [19,-14], [34,-18]].entries()) {
      const color = ['#f7d77d', '#ff8eab', '#8cffee'][index % 3];
      ctx.shadowColor = color;
      ctx.shadowBlur = 9;
      ellipse(ctx, bx, by, 2.9, 3, color);
    }
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

function lantern(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const glow = ctx.createRadialGradient(0, -16, 2, 0, -16, 60);
  glow.addColorStop(0, '#ffdc8769');
  glow.addColorStop(1, '#ffcf6a00');
  ellipse(ctx, 0, -16, 60, 52, glow);
  line(ctx, '#3c5068', 5, 0, 3, 0, -26);
  polygon(ctx, '#593e4b', -10,-24, 10,-24, 7,-9, -7,-9);
  polygon(ctx, '#ffdb8f', -6,-22, 6,-22, 4,-12, -4,-12);
  polygon(ctx, '#d9e9f1', -12,-25, 0,-32, 12,-25);
  ctx.restore();
}

function makeMap() {
  const map = document.createElement('canvas');
  map.width = width;
  map.height = height;
  const ctx = map.getContext('2d')!;
  const random = seededRandom(322814);
  const field = ctx.createRadialGradient(590, 378, 30, 590, 370, 720);
  field.addColorStop(0, '#a7cddd');
  field.addColorStop(.58, '#769db7');
  field.addColorStop(1, '#304d71');
  ctx.fillStyle = field;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 61; i++) {
    const x = random() * width;
    const y = random() * height;
    const size = 12 + random() * 95;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.18);
    ellipse(ctx, 0, 0, size, size * .16, i % 2 ? '#e4f8ff17' : '#254f781c');
    ctx.restore();
  }
  for (let i = 0; i < 1450; i++) {
    const x = random() * width;
    const y = random() * height;
    const size = .4 + random() * 1.8;
    ellipse(ctx, x, y, size, size * .62, i % 3 ? '#e9faff25' : '#1d416635');
  }
  ctx.setLineDash([5, 11]);
  ctx.strokeStyle = '#d7f4ff7a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(47, 47, width - 94, height - 94, 44);
  ctx.stroke();
  ctx.setLineDash([]);

  for (const [x, y, s] of [[39,125,.82],[111,112,.55],[190,64,.45],[300,48,.33],[984,75,.57],[1060,120,.85],[1160,145,1.05],[49,455,.49],[1144,397,.58],[108,657,.57],[23,732,1.08],[110,780,1.14],[181,767,.72],[1050,751,.77],[1145,781,1.18],[1194,678,.8]]) {
    pine(ctx, x, y, s, s > .76);
  }

  for (const [x, y, scale] of [[170,185,.9],[1016,219,1.1],[178,600,1],[1038,628,1],[70,350,.8],[1124,490,.8]]) lantern(ctx, x, y, scale);

  for (const [x, y] of [[252,158],[941,168],[222,540],[998,553],[335,674],[832,665],[299,307],[956,440]]) {
    line(ctx, '#496c8a42', 2, x - 21, y + 14, x + 1, y + 7, x + 15, y + 11, x + 33, y - 1);
    polygon(ctx, '#d9effb36', x-36,y+15, x-16,y+11, x-5,y+18, x+17,y+16, x+31,y+22, x-9,y+24);
  }
  const shade = ctx.createRadialGradient(600, 385, 260, 600, 385, 720);
  shade.addColorStop(0, '#0b193300');
  shade.addColorStop(1, '#0a163c91');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  return map;
}

function crystal(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, broken: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (broken) {
    polygon(ctx, '#5f8ead', -32, 2, -18,-49, -1,-25, 6,-41, 20,-19, 30,1, 3,13);
    polygon(ctx, '#a5d7ea', -32,2, -18,-49, -12,-5, 3,13);
  } else {
    polygon(ctx, '#4db1db', -30,-7, -29,-86, 0,-143, 29,-83, 30,-11, 1,12);
    polygon(ctx, '#b6f6ff', -29,-86, 0,-143, -4,-77, -12,-42, -30,-7);
    polygon(ctx, '#e4fcff', 0,-143, 12,-78, -4,-77, -29,-86);
    polygon(ctx, '#84e5f8', -4,-77, 12,-78, 10,-12, 1,12, -12,-42);
    polygon(ctx, '#307ed1', 12,-78, 29,-83, 30,-11, 1,12, 10,-12);
    line(ctx, '#d9ffffa6', 2, -4,-77, -12,-42, 1,11);
    line(ctx, '#d9ffffa6', 1.5, 9,-55, 17,-48, 25,-56);
  }
  ctx.restore();
}

function tower(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, hit: number, broken: boolean) {
  const light = ctx.createRadialGradient(x, y - 18, 7, x, y - 18, 123);
  light.addColorStop(0, hit ? '#ffaba7a0' : '#caffffae');
  light.addColorStop(1, '#b4ffff00');
  ellipse(ctx, x, y - 18, 124, 113, light);
  ellipse(ctx, x + 13, y + 13, 72, 27, '#315c8666');
  ellipse(ctx, x, y + 5, 67, 26, '#4e80a4');
  ellipse(ctx, x, y, 64, 23, '#b3dbeb');
  ellipse(ctx, x, y - 1, 57, 18, '#6aa4c1');
  ctx.beginPath();
  ctx.ellipse(x, y, 63, 22, 0, 0, Math.PI * 2);
  ctx.strokeStyle = hit ? '#ffe7de' : '#defcffbd';
  ctx.lineWidth = 2;
  ctx.stroke();
  crystal(ctx, x - 29, y - 1, .48, broken);
  crystal(ctx, x + 31, y - 1, .59, broken);
  crystal(ctx, x, y - 8, 1, broken);
  if (broken) return;
  for (let i = 0; i < 9; i++) {
    const phase = time / 730 + i * 2.27;
    const px = x + Math.cos(phase) * (33 + i * 4);
    const py = y - (time / 40 + i * 18) % 136;
    const radius = 1.5 + i % 3;
    line(ctx, '#c5ffffbb', 1.2, px - radius, py, px + radius, py);
    line(ctx, '#c5ffffbb', 1.2, px, py - radius, px, py + radius);
  }
}

function snowman(ctx: CanvasRenderingContext2D, x: number, y: number, variant: number, time: number, phase: number, facing: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = Math.sin(time / 95 + phase);
  const scarf = ['#ec708a', '#6ccec2', '#f3b06f', '#ac9ee7'][variant];
  ellipse(ctx, 2, 4, 16, 7, '#203c6070');
  ctx.translate(0, bob * 2);
  ctx.scale(facing, 1);
  line(ctx, '#564c56', 2, -9,-12, -17,-18, -20,-16);
  line(ctx, '#564c56', 2, 9,-12, 17,-18, 19,-21);
  ellipse(ctx, 0, -9, 13, 13, '#a6c8dd');
  ellipse(ctx, -1, -11, 12, 11, '#e9f5fc');
  ellipse(ctx, 0, -15, 11, 3.7, scarf);
  polygon(ctx, scarf, 7,-16, 14,-14, 12,-6, 8,-9);
  ellipse(ctx, 0, -25, 10.2, 9.1, '#e9f8ff');
  ellipse(ctx, -3, -25, 1.3, variant === 1 ? .65 : 1.6, '#233a5a');
  ellipse(ctx, 3.7, -25.5, 1.3, variant === 2 ? .65 : 1.55, '#233a5a');
  polygon(ctx, '#ee9556', 0,-23, 9,-22, 1,-20);
  ellipse(ctx, -6, -22, 2, 1, '#f8acc2');
  ellipse(ctx, 1, -8, 1.4, 1.4, '#52718e');
  if (variant % 2 === 0) {
    line(ctx, '#283c57', 3, -9,-30, 8,-33);
    polygon(ctx, '#283c57', -6,-31, -8,-40, 4,-43, 7,-33);
    line(ctx, scarf, 2, -6,-33, 5,-35);
  } else {
    ellipse(ctx, 0, -32, 9, 5, scarf);
    ellipse(ctx, 1, -38, 3.5, 3.4, '#e8faff');
  }
  ctx.restore();
}

function defender(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, name: string, facing: number, active: boolean, time: number, mine: boolean, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = active ? Math.sin(time / 64) * 2.6 : 0;
  if (mine) {
    ellipse(ctx, 0, 2, 19, 9, '#b4ffff66');
    ctx.strokeStyle = '#cbffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ellipse(ctx, 2, 3, 14, 6, '#24466599');
  ctx.save();
  ctx.translate(0, bob);
  ctx.scale(facing, 1);
  const step = active ? Math.sin(time / 75) * 2 : 0;
  ellipse(ctx, -5, -1 + step, 5, 4, '#203451');
  ellipse(ctx, 5, -1 - step, 5, 4, '#203451');
  ellipse(ctx, 0, -12, 12.5, 12, '#28455e');
  ellipse(ctx, -1, -13, 10.5, 10, color);
  line(ctx, '#ffffff8a', 1, 3,-15, 3,-5);
  ellipse(ctx, -11, -11 + step, 4, 4, '#30455f');
  ellipse(ctx, 11, -11 - step, 4, 4, '#30455f');
  ellipse(ctx, 0, -26, 12, 11.5, '#29435e');
  ellipse(ctx, 0, -28, 10, 10, color);
  ellipse(ctx, 2, -24, 8, 6.5, '#f5d5bb');
  ellipse(ctx, .2, -24, 1.2, 1.65, '#233651');
  ellipse(ctx, 5.5, -24, 1.2, 1.65, '#233651');
  ellipse(ctx, -1, -39, 4, 4, '#e6faff');
  line(ctx, '#f0f7fd', 2.9, -9,-29, 9,-29);
  line(ctx, '#e9f4fd', 2.8, -7,-18, 8,-18, 10,-14);
  ctx.restore();
  if (name) {
    ctx.font = '800 12px system-ui';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#152e47';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeText(name, 0, -49 + bob);
    ctx.fillStyle = mine ? '#c8ffff' : '#fff';
    ctx.fillText(name, 0, -49 + bob);
  }
  ctx.restore();
}

type Spark = Point & { vx: number; vy: number; size: number };
type Animation = Effect & { started: number; sparks: Spark[] };

export class Battlefield {
  private ctx: CanvasRenderingContext2D;
  private map = makeMap();
  private effects: Animation[] = [];
  private previous = new Map<number | string, Point>();
  private positions = new Map<number | string, Point>();
  private lastTime = 0;
  private flakes: { x: number; y: number; size: number; speed: number }[];
  private lastPhase = '';

  constructor(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    const random = seededRandom(9830);
    this.flakes = Array.from({ length: 155 }, () => ({
      x: random() * width, y: random() * height, size: 0.6 + random() * 2.1, speed: .018 + random() * .058,
    }));
  }

  add(effect: Effect) {
    const locations = effect.kind === 'hit' ? [effect] : [effect, ...effect.victims];
    const sparks = locations.flatMap((point, index) => Array.from({ length: index === 0 ? 30 : 8 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const velocity = .045 + Math.random() * (effect.kind === 'blast' ? .47 : .15);
      return { x: point.x, y: point.y - 8, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity, size: 1 + Math.random() * 4 };
    }));
    this.effects.push({ ...effect, started: performance.now(), sparks });
  }

  draw(now: number, state: Snapshot | undefined, joined: boolean, me: string | undefined, serverNow: number) {
    const ctx = this.ctx;
    ctx.drawImage(this.map, 0, 0);
    const phase = joined && state ? state.phase : 'intro';
    if (phase !== this.lastPhase) {
      this.positions.clear();
      this.previous.clear();
      if (phase !== 'ended') this.effects = [];
      this.lastPhase = phase;
    }
    const movement = 1 - Math.exp(-Math.max(0, now - this.lastTime) / 43);
    this.lastTime = now;
    const nextPositions = new Map<number | string, Point>();
    const queue: { y: number; draw: () => void }[] = [];
    const hit = this.effects.some(effect => effect.kind === 'hit' && now - effect.started < 170) ? 1 : 0;
    if (phase === 'intro' || phase === 'lobby') {
      tower(ctx, 942, 466, now, 0, false);
      for (const [index, [x, y, scale]] of [[226,492,1.6],[168,441,1.2],[287,539,1.37],[232,584,1.1],[310,403,1.06],[1018,532,1.25],[879,534,1.32],[1050,379,1.05],[828,286,.9]].entries()) {
        snowman(ctx, x + Math.sin(now / 820 + index) * 4, y, index % 4, now, index, x > 600 ? -1 : 1, scale);
      }
      defender(ctx, 856, 585, COLORS[0], '', 1, false, now, false, 1.37);
      defender(ctx, 1002, 584, COLORS[1], '', -1, false, now, false, 1.32);
    } else if (state) {
      if (state.storm && phase === 'playing') {
        const { x, y, warning } = state.storm;
        const radius = GAME.stormRadius;
        ctx.save();
        ellipse(ctx, x, y, radius, radius, warning ? '#ffd47c33' : '#b0ebff85');
        ctx.setLineDash([12, 8]);
        ctx.lineWidth = 4;
        ctx.strokeStyle = warning ? '#ffcd68' : '#ecffff';
        ctx.stroke();
        if (!warning) {
          ctx.save();
          ctx.clip();
          for (let i = 0; i < 90; i++) {
            const sx = x - radius + (i * 73 + now * .4) % (radius * 2);
            const sy = y - radius + (i * 47 + now * .1) % (radius * 2);
            line(ctx, '#ffffffac', 2, sx, sy, sx + 20, sy + 5);
          }
          ctx.restore();
        }
        ctx.fillStyle = '#142842';
        ctx.textAlign = 'center';
        ctx.font = 'bold 22px system-ui';
        ctx.fillText(warning ? '⚠ 눈보라 주의' : '❄ 눈보라 · 이동 속도 감소', x, y - 106);
        ctx.restore();
      }
      if (state.quake && phase === 'playing') {
        const { vertical, warning } = state.quake;
        const span = GAME.quakeHalfWidth;
        ctx.save();
        ctx.translate(CENTER.x, CENTER.y);
        if (vertical) ctx.rotate(Math.PI / 2);
        ctx.fillStyle = warning ? '#ffbe473d' : '#882b4266';
        ctx.fillRect(-width / 2, -span, width, 2 * span);
        ctx.setLineDash(warning ? [14, 9] : []);
        for (const side of [-1, 1]) {
          line(ctx, warning ? '#ffdb79' : '#ff956e', 4, -width / 2, side * span, width / 2, side * span);
        }
        if (!warning) {
          const crack = [];
          for (let x = -width / 2; x <= width / 2; x += 20) {
            crack.push(x, Math.sin(x * .73) * 32 + Math.cos(x * .18) * 15);
          }
          line(ctx, '#432f48', 10, ...crack);
          line(ctx, '#ffb568', 3 + Math.sin(now / 50), ...crack);
        }
        ctx.restore();
      }
      queue.push({ y: CENTER.y, draw: () => tower(ctx, CENTER.x, CENTER.y, now, hit, state.phase === 'ended') });
      for (const bomb of state.bombs) {
        queue.push({ y: bomb.y, draw: () => this.bomb(bomb.x, bomb.y, bomb.radius, Math.max(0, bomb.detonatesAt - serverNow)) });
      }
      const smooth = (id: string | number, point: Point) => {
        const last = this.positions.get(id) ?? point;
        const position = { x: last.x + (point.x - last.x) * movement, y: last.y + (point.y - last.y) * movement };
        nextPositions.set(id, position);
        return position;
      };
      for (const enemy of state.enemies) {
        const { x, y } = smooth(enemy.id, enemy);
        queue.push({ y, draw: () => snowman(ctx, x, y, enemy.variant, now, enemy.id, x > CENTER.x ? -1 : 1) });
      }
      for (const player of state.players) {
        const { x, y } = smooth(player.id, player);
        const last = this.previous.get(player.id) ?? player;
        const moving = Math.hypot(x - last.x, y - last.y) > .22;
        queue.push({ y, draw: () => defender(ctx, x, y, player.color, player.name, player.facing, moving, now, player.id === me) });
      }
      queue.sort((a, b) => a.y - b.y).forEach(item => item.draw());
    }
    if (state?.quake && phase === 'playing') {
      ctx.save();
      ctx.fillStyle = '#301d32eb';
      ctx.fillRect(CENTER.x - 175, 20, 350, 42);
      ctx.textAlign = 'center';
      ctx.font = 'bold 21px system-ui';
      ctx.fillStyle = '#ffdc90';
      ctx.fillText(state.quake.warning ? '지진 예고 · 표시 구역을 피하세요' : '지진 발생 · 균열 위 설치 불가', CENTER.x, 48);
      ctx.restore();
    }
    this.previous = nextPositions;
    this.positions = nextPositions;
    this.effects = this.effects.filter(effect => now - effect.started < 1000);
    for (const effect of this.effects) this.animate(effect, Math.max(0, now - effect.started));
    for (const flake of this.flakes) {
      const x = (flake.x + now * flake.speed * .63 + 9 * Math.sin(now / 800 + flake.x) + width) % width;
      const y = (flake.y + now * flake.speed) % height;
      ellipse(ctx, x, y, flake.size, flake.size * .86, flake.size > 1.9 ? '#effbffb8' : '#effbff7d');
    }
    if (phase === 'playing' && state && state.hp <= 28) {
      const alarm = ctx.createRadialGradient(CENTER.x, CENTER.y, 190, CENTER.x, CENTER.y, 690);
      alarm.addColorStop(0, '#ff557400');
      alarm.addColorStop(1, `rgba(239, 50, 84, ${.23 + .14 * Math.sin(now / 230)})`);
      ctx.fillStyle = alarm;
      ctx.fillRect(0, 0, width, height);
    }
  }

  private bomb(x: number, y: number, radius: number, remaining: number) {
    const ctx = this.ctx;
    const progress = 1 - remaining / GAME.bombFuse;
    ctx.beginPath();
    ctx.setLineDash([5, 9]);
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = progress > .77 ? '#efffffac' : '#edffff43';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
    ellipse(ctx, x + 2, y + 2, 15, 6, '#233a5c86');
    ellipse(ctx, x, y - 8, 13, 12, progress > .8 ? '#d2ffff' : '#8ed4e9');
    ellipse(ctx, x - 2, y - 10, 9, 8, '#ebfcff');
    line(ctx, '#50657a', 2, x + 5,y-19, x+9,y-25, x+13,y-24);
    ellipse(ctx, x + 13, y - 24, 2.5 + progress * 2, 2.5 + progress * 2, '#ffd27f');
  }

  private animate(effect: Animation, age: number) {
    const ctx = this.ctx;
    ctx.save();
    if (effect.kind === 'blast' && age < 460) {
      const t = age / 460;
      const radius = effect.radius * (1 - (1 - t) ** 3);
      const flash = ctx.createRadialGradient(effect.x, effect.y, 0, effect.x, effect.y, Math.max(1, radius));
      flash.addColorStop(0, `rgba(242,255,255,${(1 - t) * .7})`);
      flash.addColorStop(1, '#b6f7ff00');
      ellipse(ctx, effect.x, effect.y, radius, radius, flash);
      ctx.globalAlpha = 1 - t;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = '#e9ffff';
      ctx.lineWidth = 5 - t * 4;
      ctx.stroke();
    }
    if (age < 600) {
      ctx.globalAlpha = 1 - age / 600;
      for (const spark of effect.sparks) {
        const x = spark.x + spark.vx * age;
        const y = spark.y + spark.vy * age + age * age * .00015;
        if (spark.size > 3 && effect.kind === 'blast') {
          line(ctx, '#efffff', 1.4, x - spark.size, y, x + spark.size, y);
          line(ctx, '#d3fbff', 1.4, x, y - spark.size, x, y + spark.size);
        } else {
          ellipse(ctx, x, y, spark.size, spark.size, effect.kind === 'hit' ? '#ffb1ae' : '#c9faff');
        }
      }
    }
    if (effect.victims.length || effect.kind === 'hit') {
      ctx.globalAlpha = Math.min(1, (1000 - age) / 280);
      const text = effect.kind === 'hit' ? `−${GAME.towerDamage}` : effect.victims.length > 1 ? `${effect.victims.length}마리 동시 처치!` : '+1 처치';
      ctx.font = `950 ${effect.victims.length > 1 ? 24 : 17}px system-ui`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#19374f';
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      const textY = effect.y - 32 - age * .075;
      ctx.strokeText(text, effect.x, textY);
      ctx.fillStyle = effect.kind === 'hit' ? '#ffb0bf' : effect.victims.length > 1 ? '#ffe09f' : '#e7ffff';
      ctx.fillText(text, effect.x, textY);
    }
    ctx.restore();
  }
}
