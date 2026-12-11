/* SecDev Academy — демонстрационный сервер: API-мок + раздача собранного приложения */
import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, '..', 'dist');
const app = express();
const PORT = process.env.PORT || 8787;

app.use(express.json({ limit: '256kb' }));

/* ——— simple hash для персональных флагов (совпадает с клиентом) ——— */
function flagFor(userId, chalId) {
  let h = 0x811c9dc5;
  const seed = `${userId}|${chalId}|secdev-academy`;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  let h2 = 0x9e3779b9;
  for (let i = seed.length - 1; i >= 0; i--) { h2 ^= seed.charCodeAt(i) * 31; h2 = Math.imul(h2, 0x85ebca6b) >>> 0; }
  return `SD{${h.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}}`;
}

const labs = new Map();

const problem = (res, status, title, detail) =>
  res.status(status).type('application/problem+json')
    .json({ type: `https://secdev.academy/errors/${title}`, title, status, detail });

/* ——— API ——— */
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'secdev-api', ts: Date.now() }));

app.post('/api/auth/login', (req, res) => {
  const { name, role } = req.body || {};
  if (!name || typeof name !== 'string') return problem(res, 422, 'validation-error', 'поле name обязательно');
  const handle = '@' + name.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12);
  res.json({
    access: 'demo.' + Buffer.from(JSON.stringify({ name, role })).toString('base64url'),
    expires_in: 600,
    refresh_rotation: true,
    user: { name, handle, role: role || 'student' },
  });
});

app.get('/api/tracks', (_req, res) => {
  res.set('ETag', '"tracks-v1"');
  res.json({ tracks: [{ id: 'backend', modules: 17 }, { id: 'security', modules: 16 }] });
});

app.post('/api/labs', (req, res) => {
  const { type = 'sandbox' } = req.body || {};
  const id = 'lab_' + Math.random().toString(16).slice(2, 8);
  const inst = { id, type, status: 'provisioning', createdAt: Date.now(), token: 'once-' + Math.random().toString(36).slice(2, 12) };
  labs.set(id, inst);
  setTimeout(() => { const l = labs.get(id); if (l && l.status === 'provisioning') l.status = 'running'; }, 3000);
  res.status(201).json(inst);
});

app.delete('/api/labs/:id', (req, res) => {
  const l = labs.get(req.params.id);
  if (!l) return problem(res, 404, 'not-found', 'лаборатория не найдена или уже уничтожена');
  labs.delete(req.params.id);
  res.json({ id: l.id, status: 'destroyed', snapshot: 'stored' });
});

app.post('/api/ctf/submit', (req, res) => {
  const { userId = 'guest', chalId, flag } = req.body || {};
  if (!chalId || !flag) return problem(res, 422, 'validation-error', 'нужны chalId и flag');
  const expected = flagFor(userId, chalId);
  const correct = String(flag).trim() === expected;
  res.json({ correct, awarded: correct ? 150 : 0, ...(correct ? {} : { hint: 'rate-limit: 5 попыток/мин' }) });
});

app.get('/api/scoreboard', (_req, res) =>
  res.json({ ws: '/api/scoreboard/stream', teams: 8, leader: { team: 'segment_fault', score: 8420 } }));

app.post('/api/tasks/:id/attempts', (req, res) => {
  const { code = '' } = req.body || {};
  if (code.length > 20000) return problem(res, 413, 'payload-too-large', 'код > 20 KB');
  res.status(201).json({ runId: 'run_' + Math.random().toString(16).slice(2, 8), queued: true, runner: 'isolated' });
});

app.get('/api/audit', (_req, res) =>
  res.json({ immutable: true, chain: 'sha256-merkle', entries: 6 }));

/* ——— статика + SPA fallback ——— */
app.use(express.static(dist, { maxAge: '1h', index: false }));
app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));

app.listen(PORT, '0.0.0.0', () => console.log(`SecDev Academy API → http://0.0.0.0:${PORT}`));
