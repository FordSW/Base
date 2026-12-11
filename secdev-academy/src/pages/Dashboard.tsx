import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Page, Progress, Ring, Modal } from '../components/chrome';
import { useApp } from '../store';
import { levels, skills, allModules, getModule } from '../data/curriculum';

export default function Dashboard() {
  const { s, d, toast } = useApp();
  const nav = useNavigate();
  const user = s.user!;
  const pct = Math.round((s.dailyXp / 500) * 100);
  const levelInfo = levels[Math.min(user.level, 5)];

  const cols = [0, 1, 2, 3, 4, 5].map(lv => ({
    lv,
    items: skills.filter(sk => sk.level === lv),
  }));

  const weak = Object.entries(s.mastery)
    .filter(([, v]) => v > 0 && v < 60)
    .map(([id, v]) => ({ m: getModule(id), v }))
    .filter(x => x.m)
    .sort((a, b) => a.v - b.v)
    .slice(0, 4);

  const nextModule = allModules.find(m => (s.mastery[m.id] ?? 0) < 80) ?? allModules[0];
  const nextLesson = nextModule.lessons.find(l => !s.completed.includes(l.id)) ?? nextModule.lessons[0];

  const nodeCls = (v: number | undefined) => {
    const x = v ?? 0;
    if (x >= 80) return 'gnode done';
    if (x > 0) return 'gnode weak';
    return 'gnode locked';
  };

  return (
    <Page>
      <div className="row between mb">
        <div>
          <div className="kicker mono" style={{ color: 'var(--accent)', fontSize: 12.5 }}>ЛИЧНЫЙ КАБИНЕТ</div>
          <h1 style={{ marginBottom: 4 }}>Привет, {user.name.split(' ')[0]} 👋</h1>
          <div className="row" style={{ gap: 8 }}>
            <span className="badge g">Уровень {user.level} · {levelInfo.name}</span>
            <span className="badge c">🔥 серия {s.streak} дн.</span>
            <span className="badge p">{s.xp} XP всего</span>
            {user.minor && <span className="badge w">до 18 · ур. 0–2</span>}
          </div>
        </div>
        <div className="row">
          <div className="card" style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '12px 18px' }}>
            <div style={{ position: 'relative' }}>
              <Ring v={pct} />
              <span className="mono" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700 }}>
                {pct}%
              </span>
            </div>
            <div>
              <b style={{ fontSize: 14 }}>Дневная цель</b>
              <div className="faint">{s.dailyXp} / 500 XP · потолок против переутомления</div>
            </div>
          </div>
        </div>
      </div>

      {s.frozen && (
        <div className="banner mb">
          <b>🧊 Прогресс заморожен.</b> Заморозка сохраняет данные до 60 дней — ничего не потеряется.
          <button className="btn sm" style={{ marginLeft: 12 }} onClick={() => { d({ t: 'freeze', on: false }); toast('Заморозка снята'); }}>Снять заморозку</button>
        </div>
      )}

      <div className="grid g4 mb">
        <div className="stat"><div className="v">{s.completed.length}</div><div className="k">уроков завершено</div></div>
        <div className="stat"><div className="v">{Object.values(s.mastery).filter(v => v >= 80).length}</div><div className="k">тем на мастерстве ≥ 80%</div></div>
        <div className="stat"><div className="v">{s.ctfSolved.length}</div><div className="k">флагов в CTF</div></div>
        <div className="stat"><div className="v">{s.reviewsDone.length}</div><div className="k">работ проверено</div></div>
      </div>

      <div className="card mb">
        <div className="row between">
          <div>
            <div className="panel-title">Продолжить обучение</div>
            <h3 style={{ marginBottom: 4 }}>{nextModule.title} → {nextLesson.title}</h3>
            <div className="small muted">Мастерство модуля: {s.mastery[nextModule.id] ?? 0}% · зеркало: {nextModule.mirror}</div>
          </div>
          <div className="row">
            <Link className="btn primary" to={`/app/lesson/${nextModule.id}/${nextLesson.id}`}>Продолжить урок</Link>
            <Link className="btn" to={`/app/learn/${nextModule.id}`}>Все уроки модуля</Link>
          </div>
        </div>
        <div className="mt"><Progress v={s.mastery[nextModule.id] ?? 0} /></div>
      </div>

      <div className="card mb">
        <div className="row between mb">
          <div>
            <div className="panel-title">Персональная карта навыков</div>
            <div className="faint">Зелёное — мастерство ≥ 80% (тема засчитана + повтор через 14 дней), жёлтое — слабая зона, тусклое — не начато. Клик по теме открывает модуль.</div>
          </div>
          <span className="chip c">граф тем · 0–100%</span>
        </div>
        <div className="graph">
          <div className="graph-inner">
            {cols.map(col => (
              <div className="gcol" key={col.lv}>
                <div className="gtitle">Ур. {col.lv} · {levels[col.lv].name}</div>
                {col.items.map(sk => {
                  const v = s.mastery[sk.id] ?? 0;
                  const mod = getModule(sk.id);
                  return (
                    <div key={sk.id} className={nodeCls(v)}
                      style={{ cursor: mod ? 'pointer' : 'default' }}
                      title={`${sk.name}: ${v}%`}
                      onClick={() => mod && nav(`/app/learn/${mod.id}`)}>
                      <div className="gv">{v}%</div>
                      <div className="gn">{sk.name}</div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <div className="panel-title">Слабые зоны → план на неделю</div>
          {weak.length === 0 && <div className="faint">Слабых зон нет — включите новые модули.</div>}
          <div className="stack" style={{ gap: 10 }}>
            {weak.map(({ m, v }) => (
              <div key={m!.id}>
                <div className="row between small">
                  <Link to={`/app/learn/${m!.id}`}>{m!.title}</Link>
                  <span className="mono faint">{v}%</span>
                </div>
                <Progress v={v} w />
              </div>
            ))}
          </div>
          <p className="faint mt mb0">Диагностика формируется после каждого модуля. Интервальное повторение: проверка через 14 дней.</p>
        </div>

        <div className="card">
          <div className="panel-title">Быстрые действия</div>
          <div className="stack" style={{ gap: 10 }}>
            <button className="btn" style={{ justifyContent: 'flex-start' }} onClick={() => nav('/app/labs')}>🧪 Запустить лабораторию одной кнопкой</button>
            <button className="btn" style={{ justifyContent: 'flex-start' }} onClick={() => nav('/app/ctf')}>🚩 Тренировка в CTF-арене</button>
            <button className="btn" style={{ justifyContent: 'flex-start' }} onClick={() => nav('/app/portfolio')}>🗂 Собрать портфолио</button>
            <button className="btn" style={{ justifyContent: 'flex-start' }} onClick={() => nav('/curriculum')}>📚 Программа и ворота уровней</button>
            <div className="divider" style={{ margin: '6px 0' }} />
            <button className="btn ghost sm" style={{ justifyContent: 'flex-start' }}
              onClick={() => { d({ t: 'freeze', on: !s.frozen }); toast(s.frozen ? 'Заморозка снята' : 'Прогресс заморожен до 60 дней'); }}>
              {s.frozen ? '▶️ Снять заморозку прогресса' : '🧊 Заморозить прогресс (до 60 дней)'}
            </button>
          </div>
        </div>
      </div>
    </Page>
  );
}
