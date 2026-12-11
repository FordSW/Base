import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Page } from '../components/chrome';
import { useApp } from '../store';
import { allModules, getModule, levels } from '../data/curriculum';

/* детерминированный «QR»-паттерн для демонстрации верификации */
function Qr({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
    const n = 21;
    const grid: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) grid[y][x] = rnd() > 0.52;
    const finder = (ox: number, oy: number) => {
      for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
        const edge = x === 0 || x === 6 || y === 0 || y === 6;
        const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        grid[oy + y][ox + x] = edge || core;
      }
      for (let y = -1; y <= 7; y++) for (let x = -1; x <= 7; x++) {
        const gy = oy + y, gx = ox + x;
        if (gy >= 0 && gy < n && gx >= 0 && gx < n && (x === -1 || x === 7 || y === -1 || y === 7)) grid[gy][gx] = false;
      }
    };
    finder(0, 0); finder(14, 0); finder(0, 14);
    return grid;
  }, [seed]);
  return (
    <svg className="qr" viewBox="0 0 21 21" shapeRendering="crispEdges">
      {cells.map((row, y) => row.map((on, x) => on ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#000" /> : null))}
    </svg>
  );
}

export default function Portfolio() {
  const { s, d, toast } = useApp();
  const user = s.user!;

  const projects = allModules
    .filter(m => (s.mastery[m.id] ?? 0) > 0)
    .map(m => ({
      id: m.id,
      title: m.track === 'backend' ? `Проект: ${m.title}` : `Кейс: ${m.title}`,
      module: m,
      mastery: s.mastery[m.id] ?? 0,
      visible: s.visibility[m.id] ?? (m.id === 'python' || m.id === 'hygiene' ? 'public' : 'private'),
    }))
    .slice(0, 6);

  const certs = [
    { id: 'cert-l1', name: 'Уровень 1 · Основы', date: '2026-11-20', exam: 'Мини-проект: заметки с авторизацией', reviewers: '@mkoval, @vlas' },
    { id: 'cert-l0', name: 'Уровень 0 · Старт', date: '2026-10-02', exam: 'Тест + настройка рабочего окружения', reviewers: '@mkoval' },
  ];

  const toggle = (key: string) => {
    d({ t: 'vis', key });
    toast(s.visibility[key] === 'public' ? 'Элемент скрыт с публичной страницы' : 'Элемент опубликован');
  };

  return (
    <Page>
      <div className="card mb">
        <div className="row between">
          <div className="row">
            <span className="avatar" style={{ width: 64, height: 64, fontSize: 24 }}>{user.name.slice(0, 1)}</span>
            <div>
              <h1 style={{ marginBottom: 2 }}>{user.name}</h1>
              <div className="row" style={{ gap: 8 }}>
                <span className="chip mono">{user.handle}</span>
                <span className="badge g">Уровень {user.level} · {levels[user.level].name}</span>
                <span className="badge c">{s.xp} XP</span>
                <span className="badge p">🔥 {s.streak}</span>
              </div>
            </div>
          </div>
          <div className="row">
            <span className="faint mono">secdev.academy/u{user.handle}</span>
            <button className="btn sm" onClick={() => toast('Публичная ссылка скопирована (демо)')}>Поделиться</button>
          </div>
        </div>
        <p className="small muted mt mb0">
          Публичная страница отдаёт только видимые элементы — без персональных полей. Видимость каждого элемента вы контролируете.
        </p>
      </div>

      <div className="grid g4 mb">
        <div className="stat"><div className="v">{projects.length}</div><div className="k">проектов в портфолио</div></div>
        <div className="stat"><div className="v">{certs.length}</div><div className="k">сертификатов</div></div>
        <div className="stat"><div className="v">{s.ctfSolved.length}</div><div className="k">флагов CTF</div></div>
        <div className="stat"><div className="v">{Object.values(s.mastery).filter(v => v >= 80).length}</div><div className="k">тем на мастерстве</div></div>
      </div>

      <h3>🗂 Проекты (собираются автоматически)</h3>
      <div className="grid g2 mb">
        {projects.map(p => (
          <div className="card" key={p.id}>
            <div className="row between">
              <span className={`badge ${p.module.track === 'backend' ? 'g' : 'p'}`}>{p.module.track === 'backend' ? 'Backend' : 'Security'}</span>
              <button className="btn sm ghost" onClick={() => toggle(p.id)}>
                {p.visible === 'public' ? '🌐 публично' : '🔒 скрыто'}
              </button>
            </div>
            <h3 style={{ fontSize: 16.5, margin: '10px 0 4px' }}>{p.title}</h3>
            <p className="small muted">{p.module.mirror} · стек: {p.module.topics.slice(0, 4).join(', ')}</p>
            <div className="row between small">
              <span className="muted">автопроверка: {p.mastery}%</span>
              <Link to={`/app/learn/${p.id}`}>открыть →</Link>
            </div>
          </div>
        ))}
      </div>

      <h3>🎓 Сертификаты</h3>
      <div className="grid g2 mb">
        {certs.map(c => (
          <div className="cert" key={c.id}>
            <div className="row between">
              <div>
                <div className="panel-title" style={{ marginBottom: 6 }}>SecDev Academy</div>
                <h3 style={{ marginBottom: 4 }}>{c.name}</h3>
                <div className="small muted">Экзамен: {c.exam}</div>
                <div className="faint">Дата: {c.date} · рецензенты: {c.reviewers}</div>
                <div className="tag-row mt">
                  <span className="badge g">✓ два рецензента</span>
                  <span className="badge c">прокторинг</span>
                </div>
              </div>
              <div className="center">
                <Qr seed={c.id + user.handle} />
                <div className="faint" style={{ fontSize: 10 }}>verify</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="banner ok">
        <b>Проверка подлинности:</b> QR ведёт на <span className="mono">/certificates/verify</span> — публичная страница
        с датой, уровнем и рецензентами, без персональных данных. Сертификат уровня выдаётся после практического экзамена
        (6–24 ч в лаборатории) с рецензией двух менторов; при нарушении правил — отзыв.
      </div>
    </Page>
  );
}
