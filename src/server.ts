import { networkInterfaces } from 'node:os';
import { BlockList } from 'node:net';
import express from 'express';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { Server } from 'socket.io';
import { GAME, type ClientEvents, type ServerEvents } from './config';
import { Match } from './game';

const app = express();
const server = createServer(app);
const io = new Server<ClientEvents, ServerEvents>(server);
const match = new Match();
const broadcast = () => io.emit('state', match.snapshot(Date.now()));

io.on('connection', socket => {
  socket.emit('state', match.snapshot(Date.now()));
  socket.on('join', (rawName, reply) => {
    if (typeof reply !== 'function') return;
    const name = typeof rawName === 'string' ? rawName.trim().slice(0, 16) : '';
    if (!name) return reply({ ok: false, message: '닉네임을 입력해 주세요.' });
    if (!match.join(socket.id, name)) return reply({ ok: false, message: '방이 가득 찼어요. 자리가 나면 다시 참여해 주세요.' });
    socket.join('players');
    reply({ ok: true });
    broadcast();
  });
  socket.on('chat', raw => {
    const player = match.players.get(socket.id);
    if (!player || typeof raw !== 'string') return;
    const text = raw.trim().slice(0, 150);
    if (text) io.to('players').emit('chat', { name: player.name, color: player.color, text });
  });
  socket.on('upgrade', (key, points) => {
    match.upgrade(socket.id, key, points);
  });
  socket.on('difficulty', level => {
    if (socket.id !== match.captain || match.phase !== 'lobby') return;
    if (typeof level !== 'string' || !Object.hasOwn(GAME.difficulty, level)) return;
    match.difficulty = level;
    broadcast();
  });
  socket.on('quakes', enabled => {
    if (!match.players.has(socket.id) || match.phase !== 'lobby' || typeof enabled !== 'boolean') return;
    match.quakesEnabled = enabled;
    broadcast();
  });
  socket.on('storms', enabled => {
    if (!match.players.has(socket.id) || match.phase !== 'lobby' || typeof enabled !== 'boolean') return;
    match.stormsEnabled = enabled;
    broadcast();
  });
  socket.on('start', () => {
    if (!match.players.has(socket.id)) return;
    match.start(Date.now());
    broadcast();
  });
  socket.on('lobby', () => {
    if (match.phase !== 'ended' || !match.players.has(socket.id)) return;
    match.lobby();
    broadcast();
  });
  socket.on('input', input => {
    if (!input || !Number.isFinite(input.x) || !Number.isFinite(input.y)) return;
    match.input(socket.id, {
      x: Math.max(-1, Math.min(1, input.x)), y: Math.max(-1, Math.min(1, input.y)), bomb: input.bomb === true,
    });
  });
  socket.on('disconnect', () => {
    match.leave(socket.id);
    broadcast();
  });
});

setInterval(() => match.tick(Date.now(), effect => io.emit('effect', effect)), 1000 / GAME.tickRate);
setInterval(broadcast, 1000 / GAME.snapshotRate);

app.get('/healthz', (_request, response) => response.send('ok'));
if (process.argv.includes('--vite')) {
  const { createServer: createVite } = await import('vite');
  const vite = await createVite({ server: { middlewareMode: true, hmr: { server } }, appType: 'spa' });
  app.use(vite.middlewares);
} else {
  app.use(express.static(resolve('dist')));
}
const port = Number(process.env.PORT || 3000);
if (process.argv.includes('--wifi')) {
  const wifi = networkInterfaces().en0?.find(info => info.family === 'IPv4');
  if (!wifi?.cidr) throw new Error('Connect to Wi-Fi on en0 before starting the demo.');
  const allowed = new BlockList();
  allowed.addSubnet(wifi.address, Number(wifi.cidr.split('/')[1]));
  server.prependListener('connection', socket => {
    if (socket.localAddress === '127.0.0.1' && socket.remoteAddress === '127.0.0.1') return;
    if (socket.localAddress !== wifi.address || !allowed.check(socket.remoteAddress ?? '0.0.0.0')) {
      socket.destroy();
    }
  });
  const invite = `http://${wifi.address}:${port}/`;
  app.get('/invite', (_request, response) => response.json({ invite }));
  console.log('Wi-Fi demo', invite);
} else {
  app.get('/invite', (_request, response) => response.json({ invite: null }));
}
server.listen(port, '0.0.0.0', () => console.log(`Snow Pang listening on http://localhost:${port}`));
