import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Page, Progress } from '../components/chrome';
import { useApp } from '../store';
import { getModule, levels } from '../data/curriculum';

export default function ModulePage() {
  const { moduleId } = useParams();
  const { s, toast } = useApp();
  const mod = getModule(moduleId ?? '');

  if (!mod) {
    return (
      <Page><div className="empty"><div className="ic">🔍</div><h3>Модуль не найден</h3><Link to="/curriculum">К программе</Link></div></Page>
    );
  }

  const mastery = s.mastery[mod.id] ?? 0;
  const doneCount = mod.lessons.filter(l => s.completed.includes(l.id)).length;

  return (
    <Page>
      <div className="faint mb"><Link to="/curriculum">Программа</Link> / ур. {mod.level} / {mod.title}</div>
      <div className="row between mb">
        <div>
          <div className="row" style={{ gap: 8, marginBottom: 8 }}>
            <span className={`badge ${mod.track === 'backend' ? 'g' : 'p'}`}>{mod.track === 'backend' ? 'Backend' : 'Security'}</span>
            <span className="badge c">Уровень {mod.level} · {levels[mod.level].name}</span>
            <span className="badge">{mod.lessons.length} урока</span>
          </div>
          <h1 style={{ marginBottom: 6 }}>{mod.title}</h1>
          <div className="tag-row">{mod.topics.map(t => <span className="pill" key={t}>{t}</span>)}</div>
        </div>
        <div style={{ minWidth: 240 }}>
          <div className="row between small mb" style={{ marginBottom: 6 }}>
            <span className="muted">Мастерство</span><b className="mono">{mastery}%</b>
          </div>
          <Progress v={mastery} />
          <div className="faint mt">{doneCount} / {mod.lessons.length} уроков · порог засчёта 80% + повтор через 14 дней</div>
        </div>
      </div>

      <div className="grid g3 mb">
        <div className="card">
          <div className="panel-title">🔍 Зеркало безопасности</div>
          <p className="small mb0">{mod.mirror}</p>
        </div>
        <div className="card">
          <div className="panel-title">🧪 Лаборатория модуля</div>
          <p className="small mb0">{mod.lab}</p>
          <Link className="btn sm mt" to="/app/labs">Запустить →</Link>
        </div>
        <div className="card">
          <div className="panel-title">⚡ Автопроверка</div>
          <p className="small mb0 muted">Тесты автора, линтеры, SAST и детекторы состояния. Три уровня подсказок с потерей баллов, детектор плагиата.</p>
        </div>
      </div>

      <div className="stack">
        {mod.lessons.map((l, i) => {
          const done = s.completed.includes(l.id);
          return (
            <div className="card hover" key={l.id}>
              <div className="row between">
                <div className="row" style={{ gap: 14 }}>
                  <span className="avatar" style={{ width: 40, height: 40, fontSize: 15, borderRadius: 11, filter: done ? 'none' : 'grayscale(1)', opacity: done ? 1 : .75 }}>
                    {done ? '✓' : i + 1}
                  </span>
                  <div>
                    <b>{l.title}</b>
                    <div className="faint">{l.minutes} мин · {l.task ? 'теория + задание с автопроверкой' : 'теория + мини-тест'}{done ? ' · пройден' : ''}</div>
                  </div>
                </div>
                <div className="row">
                  {l.task && <span className="badge w">⚡ {l.task.xp} XP</span>}
                  <Link className={`btn sm ${done ? '' : 'primary'}`} to={`/app/lesson/${mod.id}/${l.id}`}>
                    {done ? 'Повторить' : 'Открыть'}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="banner mt">
        <b>Ворота уровня {mod.level}:</b> {levels[mod.level].gate}. Без их прохождения следующий уровень закрыт.
        {mod.level >= 3 && <> Атакующие лаборатории уровня 3+ требуют <b>принятого кодекса поведения</b>{s.user?.minor ? ' и <b>согласия законного представителя</b>' : ''}.</>}
      </div>
    </Page>
  );
}
