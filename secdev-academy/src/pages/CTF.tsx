import React, { useState } from 'react';
import { Page, Modal } from '../components/chrome';
import { useApp } from '../store';
import { challenges, categories, dynamicPoints, flagFor, scoreboard, ctfFormats } from '../data/ctf';

export default function CTF() {
  const { s, d, addXp, toast } = useApp();
  const [cat, setCat] = useState<string>('all');
  const [input, setInput] = useState<Record<string, string>>({});
  const [wrong, setWrong] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [rules, setRules] = useState(!s.ethics.code);

  const list = challenges.filter(c => cat === 'all' || c.category === cat);

  const submit = (id: string) => {
    const val = (input[id] ?? '').trim();
    if (!val) { toast('Введите флаг', 'err'); return; }
    const ok = val === flagFor(s.user?.handle ?? 'guest', id);
    if (ok) {
      if (s.ctfSolved.includes(id)) { toast('Флаг уже засчитан'); return; }
      const ch = challenges.find(c => c.id === id)!;
      const pts = dynamicPoints(ch);
      d({ t: 'solve', chal: id });
      addXp(Math.min(100, Math.round(pts / 4)), `флаг ${ch.title}`);
      setWrong(w => ({ ...w, [id]: false }));
      toast(`⚑ Верно! +${Math.min(100, Math.round(pts / 4))} XP · очков команде: ${pts}`);
    } else {
      setWrong(w => ({ ...w, [id]: true }));
      toast('Флаг неверен — учтите rate limit на перебор', 'err');
    }
  };

  if (rules) {
    return (
      <Page>
        <div style={{ maxWidth: 660, margin: '0 auto' }}>
          <div className="card">
            <h2>🚩 Правила CTF-арены</h2>
            <ul className="small">
              <li>Все мишени — учебные стенды платформы. Атаки на внешние ресурсы запрещены.</li>
              <li>Флаги уникальны на участника: перебор и чужие флаги не засчитываются.</li>
              <li>Компрометация инфраструктуры арены, DoS и флуд-команды — блокировка.</li>
              <li>OSINT-задания только на вымышленных персонах и организациях платформы.</li>
              <li>Задания уровня 3+ требуют принятого кодекса поведения.</li>
            </ul>
            <label className="check mt">
              <input type="checkbox" onChange={e => { if (e.target.checked) { setRules(false); d({ t: 'ethics', code: true }); toast('Добро пожаловать на арену!'); } }} />
              <span>Принимаю правила арены и кодекс поведения</span>
            </label>
          </div>
        </div>
      </Page>
    );
  }

  return (
    <Page>
      <div className="row between mb">
        <div>
          <div className="kicker mono" style={{ color: 'var(--accent)', fontSize: 12.5 }}>CTF-АРЕНА</div>
          <h1>Сезон «Зимний разбор» · Jeopardy</h1>
          <p className="muted" style={{ maxWidth: 640 }}>
            Динамическая стоимость: очки падают по числу решений. Первые крови, командные турниры, архив прошлых
            соревнований как тренировочные лаборатории. Категории: {categories.join(', ')}.
          </p>
        </div>
        <div className="card" style={{ minWidth: 240 }}>
          <div className="panel-title">Ваш прогресс</div>
          <div className="row between small"><span className="muted">Флагов</span><b className="mono">{s.ctfSolved.length} / {challenges.length}</b></div>
          <div className="row between small"><span className="muted">Очков команде</span><b className="mono">{scoreboard.find(t => t.me)?.score ?? 0}</b></div>
          <div className="faint">очки в Redis, фиксация в PostgreSQL</div>
        </div>
      </div>

      <div className="nav mb" style={{ gap: 6 }}>
        <a href="#" className={cat === 'all' ? 'active' : ''} onClick={e => { e.preventDefault(); setCat('all'); }}>все</a>
        {categories.map(c => (
          <a key={c} href="#" className={cat === c ? 'active' : ''} onClick={e => { e.preventDefault(); setCat(c); }}>{c}</a>
        ))}
      </div>

      <div className="grid g2 mb">
        {list.map(c => {
          const solved = s.ctfSolved.includes(c.id);
          return (
            <div className="card" key={c.id} style={{ opacity: solved ? .85 : 1 }}>
              <div className="ctf-chal">
                <div>
                  <div className="row" style={{ gap: 8 }}>
                    <span className="badge c">{c.category}</span>
                    <span className="badge">ур. {c.level}</span>
                    {solved && <span className="badge g">✓ решено</span>}
                  </div>
                  <h3 style={{ margin: '10px 0 4px' }}>{c.title}</h3>
                </div>
                <div className="points">{dynamicPoints(c)} ▲</div>
              </div>
              <p className="small muted">{c.desc}</p>
              <div className="tag-row mb">
                <span className="pill">{c.labType}</span>
                <span className="pill">решений: {c.solves}</span>
              </div>

              {showHint[c.id] && <div className="hint-box">💡 {c.hint}</div>}

              {!solved ? (
                <div className="row">
                  <input className="f" style={{ flex: 1, minWidth: 180 }} placeholder="SD{...}"
                    value={input[c.id] ?? ''}
                    onChange={e => setInput(v => ({ ...v, [c.id]: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && submit(c.id)} />
                  <button className="btn primary sm" onClick={() => submit(c.id)}>Отправить</button>
                  <button className="btn sm ghost" onClick={() => setShowHint(h => ({ ...h, [c.id]: true }))}>Подсказка</button>
                </div>
              ) : (
                <div className="callout ok mb0"><b>Флаг принят</b>Задание попадёт в ваше портфолио и разбор после закрытия тура (write-up).</div>
              )}
              {wrong[c.id] && !solved && <div className="faint mt" style={{ color: 'var(--danger)' }}>Неверно · обратный отсчёт rate limit активен</div>}
            </div>
          );
        })}
      </div>

      <div className="grid g2">
        <div className="card">
          <div className="panel-title">Таблица лидеров (WS /scoreboard)</div>
          <div className="table-wrap scoreboard" style={{ border: 'none' }}>
            <table className="tbl" style={{ minWidth: 0 }}>
              <thead><tr><th>#</th><th>Команда</th><th>Очки</th><th>Решений</th></tr></thead>
              <tbody>
                {scoreboard.map(t => (
                  <tr key={t.rank} className={t.me ? 'me' : ''}>
                    <td className="mono">{t.rank}</td>
                    <td>{t.team} {t.me && <span className="badge g">вы</span>}</td>
                    <td className="mono">{t.score}</td>
                    <td className="mono">{t.solves}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="panel-title">Форматы арены</div>
          <div className="stack" style={{ gap: 10 }}>
            {ctfFormats.map(f => (
              <div key={f.name}>
                <b className="small">{f.name}</b>
                <div className="faint">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}
