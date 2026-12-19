import { io, type Socket } from 'socket.io-client';
import { Battlefield } from './art';
import { availablePoints, multiplier, upgradeKeys, onFault, GAME, type ClientEvents, type Input, type Player, type ServerEvents, type Snapshot } from './config';
import './style.css';

function element<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T;
}

const field = new Battlefield(element<HTMLCanvasElement>('battlefield'));
const socket: Socket<ServerEvents, ClientEvents> = io({ transports: ['websocket'] });
const nickname = element<HTMLInputElement>('nickname');
const touchControls = element('touch-controls');
const storageKey = 'snow-pang.nickname';
try {
  nickname.value = localStorage.getItem(storageKey) ?? '';
} catch {
  // Private browsing can disable storage.
}
const joinButton = element<HTMLButtonElement>('join-button');
const joinError = element('join-error');
const joinScreen = element('join-screen');
const lobbyScreen = element('lobby-screen');
const resultScreen = element('result-screen');
const veil = element('veil');
const ranking = element('ranking');
const roster = element('lobby-roster');
const resultRanks = element('result-ranks');
const connection = element('connection');
const healthFill = element('health-fill');
const cooldownFill = element('cooldown-fill');
const cooldownText = element('cooldown-text');
const chat = element('chat');
const messages = element('messages');
const message = element<HTMLInputElement>('message');
const difficulty = element<HTMLFieldSetElement>('difficulty');
const levels = difficulty.querySelectorAll('input');
const quakes = element<HTMLInputElement>('quakes');
const storms = element<HTMLInputElement>('storms');
const keys = new Set<string>();
const directions = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'Space']);

let snapshot: Snapshot | undefined;
let receivedAt = 0;
let joined = false;
let joinedName = '';
let screen = '';
let lastRank = '';
let lastInput = '';
let tapUntil = 0;
let toastTimeout = 0;
let lastCooldown = -1;

const formatTime = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  return [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
};

function setConnection(online: boolean) {
  connection.parentElement!.classList.toggle('online', online);
  connection.textContent = online ? '서버 연결됨' : '연결 중';
  joinButton.disabled = !online;
}

function row(player: Player | undefined, index: number, showKills: boolean) {
  const li = document.createElement('li');
  li.className = player ? 'player-row' : 'player-row empty';
  const place = document.createElement('span');
  place.className = 'rank-number';
  place.textContent = String(index + 1).padStart(2, '0');
  const dot = document.createElement('span');
  dot.className = 'avatar';
  dot.style.background = player?.color ?? '#2d405c';
  const name = document.createElement('span');
  name.className = 'player-name';
  name.textContent = player ? player.name + (player.id === socket.id ? ' (나)' : '') : '빈자리';
  li.append(place, dot);
  if (player && player.id === snapshot?.captain) {
    const badge = document.createElement('small');
    badge.textContent = '팀장';
    badge.style.color = '#ffda81';
    li.append(badge);
  }
  li.append(name);
  if (player && showKills) {
    const level = document.createElement('small');
    level.textContent = `Lv.${player.level}`;
    level.style.color = player.color;
    li.append(level);
  }
  if (showKills) {
    const kills = document.createElement('span');
    kills.className = 'player-kills';
    kills.textContent = player ? String(player.kills) : '–';
    li.append(kills);
  }
  return li;
}

const upgrades = element('upgrades');
const options = element('upgrade-options');
let upgradeStamp = '';

function showUpgrades(player?: Player) {
  const stamp = JSON.stringify([screen, player?.level, player?.upgrades]);
  if (stamp === upgradeStamp) return;
  upgradeStamp = stamp;
  upgrades.hidden = true;
  if (!player || !joined) return;

  const points = availablePoints(player);
  if (screen === 'ended') {
    resultScreen.insertBefore(upgrades, element('restart-button'));
  } else if (points > 0) {
    element('pending-upgrades').append(upgrades);
  } else return;

  upgrades.hidden = false;
  element('upgrade-title').textContent = points
    ? `레벨 ${player.level} · 개인 강화 선택 (${points}점)`
    : `레벨 ${player.level} · 강화 적용 완료`;
  options.replaceChildren();
  for (const key of upgradeKeys) {
    const rank = player.upgrades[key];
    const percent = (n: number) => ((multiplier(key, n) - 1) * 100).toFixed(1) + '%';
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = points === 0;
    button.textContent = GAME.upgrades[key].label;
    const value = document.createElement('span');
    value.textContent = points ? `${percent(rank)} → ${percent(rank + 1)}` : percent(rank);
    button.append(value);
    button.addEventListener('click', () => {
      if (socket.connected) socket.emit('upgrade', key, points);
      button.blur();
    });
    options.append(button);
  }
}

function updateView() {
  const phase = joined ? snapshot?.phase : undefined;
  const nextScreen = phase ?? 'join';
  if (screen !== nextScreen) {
    screen = nextScreen;
    chat.hidden = !joined;
    joinScreen.hidden = screen !== 'join';
    lobbyScreen.hidden = screen !== 'lobby';
    resultScreen.hidden = screen !== 'ended';
    touchControls.hidden = screen !== 'playing';
    veil.hidden = screen === 'playing';
    if (screen !== 'playing') {
      keys.clear();
      tapUntil = 0;
      lastInput = '';
    } else if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  showUpgrades(snapshot?.players.find(player => player.id === socket.id));
  difficulty.disabled = !joined || snapshot?.captain !== socket.id;
  const level = snapshot?.difficulty ?? '중';
  if (element('level').textContent !== level) element('level').textContent = level;
  for (const option of levels) option.checked = option.value === level;
  quakes.checked = snapshot?.quakesEnabled ?? false;
  storms.checked = snapshot?.stormsEnabled ?? false;
  const hp = snapshot?.hp ?? GAME.towerHealth;
  const elapsed = snapshot?.elapsed ?? 0;
  element('hp').firstChild!.textContent = String(hp);
  healthFill.style.width = `${hp / GAME.towerHealth * 100}%`;
  healthFill.style.background = hp <= 28 ? 'linear-gradient(90deg,#f16583,#ffacb5)' : '';
  healthFill.parentElement!.setAttribute('aria-valuenow', String(hp));
  element('time').textContent = formatTime(elapsed);
  element('wave').textContent = String(snapshot?.wave ?? 1).padStart(2, '0');

  const active = [...(snapshot?.players ?? [])].sort((a, b) => b.kills - a.kills);
  const leaders = [...active, ...(snapshot?.departed ?? [])].sort((a, b) => b.kills - a.kills);
  const stamp = JSON.stringify([leaders.map(({ id, name, kills, color, level }) => [id, name, kills, color, level]), active.length, snapshot?.captain, socket.id, screen]);
  if (stamp !== lastRank) {
    lastRank = stamp;
    ranking.replaceChildren(...Array.from({ length: GAME.maxPlayers }, (_, index) => row(active[index], index, true)));
    element('player-count').textContent = `${active.length} / ${GAME.maxPlayers}명 참여 중`;
    if (screen === 'lobby') roster.replaceChildren(...active.map((player, index) => row(player, index, false)));
    if (screen === 'ended') {
      resultRanks.replaceChildren(...leaders.map((player, index) => row(player, index, true)));
      element('result-mvp').textContent = leaders[0] ? `✦ MVP · ${leaders[0].name}` : '';
      element('result-kills').textContent = String(leaders.reduce((total, player) => total + player.kills, 0));
      element('result-time').textContent = formatTime(elapsed);
    }
  }
}

function join(name: string) {
  joinError.hidden = true;
  joinButton.disabled = true;
  socket.timeout(4000).emit('join', name, (error, reply) => {
    joinButton.disabled = !socket.connected;
    if (error || !reply?.ok) {
      joinError.textContent = reply?.message ?? '서버 연결에 실패했어요. 다시 시도해 주세요.';
      joinError.hidden = false;
      return;
    }
    joinedName = name;
    try {
      localStorage.setItem(storageKey, name);
    } catch {
      // Joining still works without storage.
    }
    joined = true;
    updateView();
  });
}

setConnection(false);
socket.on('connect', () => {
  setConnection(true);
  if (joinedName) join(joinedName);
});
socket.on('disconnect', () => {
  messages.replaceChildren();
  message.value = '';
  joined = false;
  snapshot = undefined;
  setConnection(false);
  updateView();
});
socket.on('state', state => {
  snapshot = state;
  receivedAt = performance.now();
  updateView();
});
socket.on('effect', effect => {
  if (joined) field.add(effect);
});

element<HTMLFormElement>('join-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = nickname.value.trim();
  if (name && socket.connected) join(name);
  else if (!name) {
    joinError.textContent = '닉네임을 입력해 주세요.';
    joinError.hidden = false;
    nickname.focus();
  }
});
for (const id of ['start-button', 'restart-button']) {
  element(id).addEventListener('click', () => socket.emit('start'));
}
element('lobby-button').addEventListener('click', () => socket.emit('lobby'));

function toast(message: string) {
  const node = element('toast');
  node.textContent = message;
  node.hidden = false;
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => { node.hidden = true; }, 3500);
}

let link = new URL(location.pathname, location.origin).toString();
fetch('/invite').then(response => response.json()).then(({ invite }) => {
  if (invite) link = invite;
}).catch(() => { /* Use the current address when offline. */ });

for (const button of document.querySelectorAll('.copy-link')) {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast('초대 링크를 복사했어요.');
    } catch {
      window.prompt('초대 링크를 복사하세요', link);
    }
  });
}

function sendInput() {
  if (screen !== 'playing' || !socket.connected) return;
  const has = (one: string, other: string) => Number(keys.has(one) || keys.has(other));
  const input: Input = {
    x: has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft'),
    y: has('KeyS', 'ArrowDown') - has('KeyW', 'ArrowUp'),
    bomb: keys.has('Space') || performance.now() < tapUntil,
  };
  const token = `${input.x},${input.y},${input.bomb}`;
  if (token !== lastInput) {
    lastInput = token;
    socket.emit('input', input);
  }
}

function updateTouches(event: TouchEvent) {
  event.preventDefault();
  if (screen !== 'playing') return;
  const held = new Set<string>();
  for (const touch of event.touches) {
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    const code = target?.closest<HTMLElement>('[data-key]')?.dataset.key;
    if (code) held.add(code);
  }
  if (held.has('Space') && !keys.has('Space')) tapUntil = performance.now() + 80;
  for (const code of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space']) {
    if (held.has(code)) keys.add(code);
    else keys.delete(code);
  }
  sendInput();
}
for (const event of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) {
  touchControls.addEventListener(event, updateTouches, { passive: false });
}

for (const option of levels) {
  option.addEventListener('change', () => {
    const level = option.value;
    if (level === '상' || level === '중' || level === '하') socket.emit('difficulty', level);
  });
}
quakes.addEventListener('change', () => socket.emit('quakes', quakes.checked));
storms.addEventListener('change', () => socket.emit('storms', storms.checked));
message.addEventListener('focus', releaseKeys);
element('chat-form').addEventListener('submit', event => {
  event.preventDefault();
  const text = message.value.trim();
  if (!joined || !socket.connected) return;
  if (text) socket.emit('chat', text);
  message.value = '';
  if (screen === 'playing') {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  } else {
    message.focus();
  }
});
socket.on('chat', ({ name, color, text }) => {
  const entry = document.createElement('p');
  const author = document.createElement('strong');
  author.textContent = name;
  author.style.color = color;
  entry.append(author, '  ' + text);
  messages.append(entry);
  if (messages.childElementCount > 60) messages.firstElementChild?.remove();
  messages.scrollTop = messages.scrollHeight;
});

window.addEventListener('keydown', event => {
  if (event.isComposing) return;
  if (event.target === message) {
    if (event.key === 'Escape') message.blur();
    return;
  }
  if (joined && event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) {
    event.preventDefault();
    message.focus();
    return;
  }
  if (screen !== 'playing' || !directions.has(event.code)) return;
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return;
  event.preventDefault();
  if (event.code === 'Space' && !event.repeat) tapUntil = performance.now() + 80;
  keys.add(event.code);
  sendInput();
});
window.addEventListener('keyup', event => {
  if (keys.delete(event.code)) {
    event.preventDefault();
    sendInput();
  }
});
function releaseKeys() {
  keys.clear();
  tapUntil = 0;
  sendInput();
}
window.addEventListener('blur', releaseKeys);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) releaseKeys();
});
window.setInterval(sendInput, 34);

function frame(now: number) {
  const serverNow = snapshot ? snapshot.now + now - receivedAt : 0;
  field.draw(now, snapshot, joined, socket.id, serverNow);
  const player = snapshot?.players.find(candidate => candidate.id === socket.id);
  const remaining = screen === 'playing' && player ? Math.max(0, player.readyAt - serverNow) : 0;
  const cooldown = GAME.bombCooldown * multiplier('cooldown', player?.upgrades.cooldown ?? 0);
  const percent = Math.round((1 - Math.min(1, remaining / cooldown)) * 100);
  const blocked = screen === 'playing' && player && onFault(player, snapshot?.quake);
  const status = blocked ? -2 : percent;
  if (status !== lastCooldown) {
    lastCooldown = status;
    cooldownFill.style.width = `${percent}%`;
    cooldownText.textContent = blocked ? '지진 · 설치 불가' : remaining > 0 ? `준비 중 · ${(remaining / 1000).toFixed(1)}초` : '눈덩이 준비 완료';
    cooldownText.parentElement!.classList.toggle('loading', blocked || remaining > 0);
  }
  requestAnimationFrame(frame);
}

updateView();
requestAnimationFrame(frame);
