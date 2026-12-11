import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Page } from '../components/chrome';
import { entryQuestions, EntryQ } from '../data/ops';
import { useApp } from '../store';

/* Упрощённая IRT-логика демо: способность θ двигаем по ответам,
   следующий вопрос выбирается по близости сложности к θ. В проде — 25–40 вопросов. */

type Answered = { q: EntryQ; correct: boolean };

const TOTAL = 12;

function recommend(theta: number) {
  if (theta < 0.8) return { level: 0, skip: [] as string[] };
  if (theta < 1.7) return { level: 1, skip: ['Компьютер и сеть'] };
  if (theta < 2.6) return { level: 2, skip: ['Компьютер и сеть', 'Python', 'Git и командная строка', 'HTTP и веб', 'SQL и БД'] };
  return { level: 3, skip: ['Компьютер и сеть', 'Python', 'Git', 'HTTP', 'SQL', 'Основы ИБ'] };
}

export default function EntryTest() {
  const { s, d, toast } = useApp();
  const nav = useNavigate();
  const [theta, setTheta] = useState(0.4);
  const [done, setDone] = useState<Answered[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [dispute, setDispute] = useState<null | 'task' | 'passed'>(null);

  const current = useMemo(() => {
    if (done.length >= TOTAL) return null;
    const left = entryQuestions.filter(q => !done.some(a => a.q.id === q.id));
    if (!left.length) return null;
    const target = theta;
    return left.reduce((best, q) => Math.abs(q.diff - target) < Math.abs(best.diff - target) ? q : best);
  }, [done, theta]);

  const answer = (i: number) => {
    if (picked !== null || !current) return;
    setPicked(i);
    const correct = i === current.correct;
    const nt = Math.max(0, Math.min(3.4, theta + (correct ? 0.30 + current.diff * 0.16 : -0.42 + current.diff * 0.08)));
    setTheta(nt);
    setTimeout(() => {
      setDone(d0 => [...d0, { q: current, correct }]);
      setPicked(null);
    }, 650);
  };

  const finished = done.length >= TOTAL || (done.length >= 8 && Math.abs(theta - (current?.diff ?? 0)) > 2.2);
  const res = recommend(theta);

  if (finished) {
    const weak = entryQuestions
      .filter(q => done.some(a => a.q.id === q.id && !a.correct))
      .map(q => q.topic);
    return (
      <Page>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <div className="center mb">
            <div className="eyebrow">📊 результат адаптивного теста</div>
            <h1>Рекомендуем начать с уровня {res.level}</h1>
            <p className="muted">
              IRT-модель оценила вашу способность: <b className="mono">θ = {theta.toFixed(2)}</b> ·
              отвечено {done.length} · верно {done.filter(a => a.correct).length}
            </p>
          </div>

          <div className="grid g2 mb">
            <div className="card">
              <div className="panel-title">Пропускаемые темы</div>
              {res.skip.length ? (
                <div className="tag-row">{res.skip.map(t => <span className="badge g" key={t}>✓ {t}</span>)}</div>
              ) : <span className="faint">Нет — начинаем с нуля, это нормально</span>}
              <p className="faint mt">Темы можно подтвердить повторно: результат всегда можно оспорить контрольным заданием.</p>
            </div>
            <div className="card">
              <div className="panel-title">Слабые зоны (в план на неделю)</div>
              {weak.length ? (
                <div className="tag-row">{[...new Set(weak)].map(t => <span className="badge w" key={t}>↗ {t}</span>)}</div>
              ) : <span className="faint">Ошибок нет — включим повышенную сложность</span>}
              <p className="faint mt">После каждого модуля платформа строит диагностику и персональный план повторения.</p>
            </div>
          </div>

          <div className="card mb">
            <div className="row between">
              <div>
                <b>Не согласны с результатом?</b>
                <div className="small muted">Пройдите контрольное задание на уровень выше — при успехе старт поднимется.</div>
              </div>
              {dispute === null && <button className="btn" onClick={() => setDispute('task')}>Оспорить результат</button>}
              {dispute === 'task' && (
                <div className="tag-row">
                  <span className="badge w">контрольное задание</span>
                  <button className="btn sm primary" onClick={() => { setDispute('passed'); d({ t: 'xp', n: 30 }); toast('+30 XP · контрольное задание выполнено'); }}>
                    Выполнить: «Найдите IDOR»
                  </button>
                </div>
              )}
              {dispute === 'passed' && (
                <span className="badge g">✓ уровень подтверждён: {Math.min(5, res.level + 1)}</span>
              )}
            </div>
          </div>

          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn primary lg" onClick={() => nav('/login')}>Сохранить и зарегистрироваться</button>
            <button className="btn lg" onClick={() => { setDone([]); setTheta(0.4); setDispute(null); }}>Пройти заново</button>
          </div>
        </div>
      </Page>
    );
  }

  if (!current) return null;
  const diffLabel = ['базовый', 'начальный', 'средний', 'продвинутый'][current.diff];

  return (
    <Page>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        <div className="row between mb">
          <div className="eyebrow" style={{ margin: 0 }}>🎯 входной тест · адаптивный</div>
          <span className="chip c">{done.length} / {TOTAL}</span>
        </div>
        <div className="progress mb"><i style={{ width: `${(done.length / TOTAL) * 100}%` }} /></div>

        <div className="card">
          <div className="row between">
            <span className="badge p">{current.topic}</span>
            <span className="qdiff" title={`Сложность: ${diffLabel}`}>
              {[0, 1, 2, 3].map(i => <i key={i} className={i <= current.diff ? 'on' : ''} />)}
            </span>
          </div>
          <div className="q" style={{ fontSize: 19, fontWeight: 650, margin: '16px 0 6px' }}>{current.q}</div>
          <div className="faint mb">{done.length < 8 ? 'Минимум 8 вопросов; тест остановится, когда модель достаточно уверена.' : 'Тест завершится в ближайшем вопросе.'}</div>

          {current.options.map((o, i) => {
            let cls = 'answer-btn';
            if (picked !== null) {
              if (i === current.correct) cls += ' right';
              else if (i === picked) cls += ' wrong';
            }
            return <button key={i} className={cls} onClick={() => answer(i)}>{o}</button>;
          })}
        </div>

        <p className="faint center mt">
          θ = {theta.toFixed(2)} · следующий вопрос подбирается по близости сложности к текущей оценке способности
        </p>
      </div>
    </Page>
  );
}
