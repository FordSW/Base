import React, { useState } from 'react';
import { Page } from '../components/chrome';
import { useApp } from '../store';
import { reviewQueue } from '../data/ops';

export default function Mentor() {
  const { s, d, toast } = useApp();
  const [sel, setSel] = useState(reviewQueue[0].id);
  const [scores, setScores] = useState<Record<string, number[]>>({});
  const [comment, setComment] = useState('');
  const sub = reviewQueue.find(r => r.id === sel)!;
  const rubric = scores[sel] ?? [3, 3, 3, 3];
  const total = rubric.reduce((a, b) => a + b, 0);
  const done = s.reviewsDone.includes(sel);

  const submit = () => {
    if (done) { toast('Работа уже проверена'); return; }
    d({ t: 'review', id: sel });
    d({ t: 'xp', n: 0 });
    toast(`Рецензия отправлена: ${sub.student} · ${total}/20`);
    setComment('');
  };

  return (
    <Page>
      <div className="row between mb">
        <div>
          <div className="kicker mono" style={{ color: 'var(--accent)', fontSize: 12.5 }}>КОНСОЛЬ МЕНТОРА</div>
          <h1>Очередь работ</h1>
          <p className="muted">Рубрики, комментарии по строкам кода, видеообзоры. Для экзаменов — рецензия минимум двух человек.</p>
        </div>
        <div className="grid g3" style={{ minWidth: 380 }}>
          <div className="stat"><div className="v">{reviewQueue.filter(r => !s.reviewsDone.includes(r.id)).length}</div><div className="k">в очереди</div></div>
          <div className="stat"><div className="v">{s.reviewsDone.length}</div><div className="k">проверено сегодня</div></div>
          <div className="stat"><div className="v">1.8 ч</div><div className="k">среднее время ответа</div></div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '300px 1fr', gap: 18, alignItems: 'start' }}>
        <div className="card" style={{ padding: 12 }}>
          <div className="panel-title" style={{ padding: '4px 6px' }}>Список</div>
          <div className="stack" style={{ gap: 8 }}>
            {reviewQueue.map(r => (
              <div key={r.id}
                style={{
                  padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
                  border: `1.5px solid ${sel === r.id ? 'var(--accent)' : 'var(--border)'}`,
                  background: sel === r.id ? 'color-mix(in srgb, var(--accent) 7%, var(--panel2))' : 'var(--bg2)',
                }}
                onClick={() => setSel(r.id)}>
                <div className="row between">
                  <b className="small mono">{r.student}</b>
                  {s.reviewsDone.includes(r.id) ? <span className="badge g">✓</span> : <span className="badge w">{r.age}</span>}
                </div>
                <div className="faint" style={{ fontSize: 12 }}>{r.task}</div>
              </div>
            ))}
          </div>
          <div className="divider" style={{ margin: '12px 0' }} />
          <div className="panel-title" style={{ padding: '0 6px' }}>Аналитика группы</div>
          <div className="small muted" style={{ padding: '0 6px' }}>
            12 студентов · 68% сдано без подсказок 3 уровня · частая ошибка: IDOR без404
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <div className="row between">
              <div>
                <h3 style={{ marginBottom: 4 }}>{sub.task}</h3>
                <div className="tag-row">
                  <span className="badge c mono">{sub.student}</span>
                  <span className="badge">ур. {sub.level}</span>
                  <span className="badge p">{sub.lang}</span>
                  <span className="badge w">{sub.xp} XP на кону</span>
                </div>
              </div>
              {done && <span className="badge g">✓ рецензия сдана</span>}
            </div>
            <pre style={{ marginTop: 14 }}><code>{sub.code}</code></pre>
            <div className="faint">Наведите на строку — комментарий по строке (демо: напишите в поле ниже с указанием номера строки).</div>
          </div>

          <div className="card">
            <div className="panel-title">Рубрика</div>
            <div className="stack" style={{ gap: 12 }}>
              {sub.rubric.map((c, i) => (
                <div key={c}>
                  <div className="row between small">
                    <span>{c}</span><span className="mono faint">{rubric[i]} / 5</span>
                  </div>
                  <input type="range" min={1} max={5} value={rubric[i]} style={{ width: '100%', accentColor: 'var(--accent)' }}
                    onChange={e => {
                      const next = [...rubric];
                      next[i] = Number(e.target.value);
                      setScores(v => ({ ...v, [sel]: next }));
                    }} />
                </div>
              ))}
            </div>
            <label className="lb">Комментарий (и код-ревью)</label>
            <textarea className="f" value={comment} onChange={e => setComment(e.target.value)}
              placeholder={'Строка 4: проверка владельца обязательна — иначе IDOR.\nИначе: логика верна, добавьте тест на чужой note_id.'} />
            <div className="row mt">
              <button className="btn primary" onClick={submit} disabled={done}>Отправить рецензию</button>
              <span className="spacer" />
              <span className="faint">итог: {total}/20 · порог сдачи 14</span>
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}
