import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Page, Progress } from '../components/chrome';
import { useApp } from '../store';
import { getLesson, Block } from '../data/curriculum';

function QuizBlock({ b }: { b: Extract<Block, { t: 'quiz' }> }) {
  const [ans, setAns] = useState<number | null>(null);
  const { addXp } = useApp();
  return (
    <div className="quiz">
      <div className="q">❓ {b.q}</div>
      {b.options.map((o, i) => {
        let cls = 'opt';
        if (ans !== null) {
          if (i === b.correct) cls += ' correct';
          else if (i === ans) cls += ' wrong';
        }
        return (
          <button key={i} className={cls} onClick={() => { if (ans === null) { setAns(i); if (i === b.correct) addXp(10, 'верный ответ в тесте'); } }}>
            {String.fromCharCode(65 + i)}. {o}
          </button>
        );
      })}
      {ans !== null && <div className="explain">{ans === b.correct ? '✅ ' : '❌ '}{b.explain}</div>}
    </div>
  );
}

function TaskPanel({ task, moduleId, lessonId, lessonCount }: any) {
  const { s, d, addXp, toast } = useApp();
  const nav = useNavigate();
  const [src, setSrc] = useState<string>(() => localStorage.getItem(`code:${lessonId}`) ?? task.starter);
  const [res, setRes] = useState<ReturnType<typeof task.check> | null>(null);
  const [running, setRunning] = useState(false);
  const [hint, setHint] = useState(0);
  const hintsUsed = s.hintsUsed[task.id] ?? 0;
  const done = s.completed.includes(lessonId);

  const hintList = [
    'Подсказка 1 (направление): подумайте, какие данные пользователь контролирует полностью — и где их обработка превращается в исполнение.',
    'Подсказка 2 (метод): выделите «белый список» того, что допустимо (символы, функции, поля), и отвергайте всё остальное до обработки.',
    'Подсказка 3 (почти решение): оставьте только нужные операции, прогоняйте ввод по токенам и выбрасывайте всё, чего нет в списке. Осталось оформить в функцию.',
  ];
  const penalty = [0.1, 0.25, 0.5];

  const runTests = (submit: boolean) => {
    setRunning(true);
    setTimeout(() => {
      const out = task.check(src);
      setRes(out);
      setRunning(false);
      if (submit) d({ t: 'attempt', task: task.id });
      if (out.ok && submit && !done) {
        const used = s.hintsUsed[task.id] ?? 0;
        const lost = Math.ceil(task.xp * penalty.slice(0, used).reduce((a, b) => a + b, 0));
        const gain = Math.max(10, task.xp - lost);
        d({ t: 'complete', lesson: lessonId });
        const cur = s.mastery[moduleId] ?? 0;
        d({ t: 'mastery', id: moduleId, v: Math.min(100, cur + Math.round(100 / lessonCount)) });
        addXp(gain, lost ? `задание сдано (потеря ${lost} XP за подсказки)` : 'задание сдано без подсказок');
        if (used >= 3) toast('Подсказки 3 уровня использованы — засчитано, но баллы снижены', 'warn');
      } else if (out.ok && submit) {
        toast('Задание уже сдано — можно экспериментировать');
      } else if (submit && !out.ok) {
        toast('Тесты не прошли — смотрите отчёт ниже', 'err');
      }
    }, 550);
  };

  return (
    <div className="card" id="task" style={{ marginTop: 22 }}>
      <div className="row between">
        <div>
          <div className="panel-title">⚡ Практическое задание · автопроверка</div>
          <h3 style={{ marginBottom: 4 }}>{task.title}</h3>
        </div>
        <div className="row">
          <span className="badge w">{task.xp} XP</span>
          {done && <span className="badge g">✓ сдано</span>}
        </div>
      </div>
      <p className="small muted">{task.brief}</p>

      <div className="editor">
        <div className="editor-bar">
          <span>main.py</span>
          <span className="spacer" />
          <span>изолированный раннер · pytest · Semgrep</span>
        </div>
        <textarea
          value={src}
          spellCheck={false}
          onChange={e => { setSrc(e.target.value); localStorage.setItem(`code:${lessonId}`, e.target.value); }}
        />
      </div>

      <div className="row mt">
        <button className="btn primary" disabled={running} onClick={() => runTests(true)}>
          {running ? '⏳ Выполняется…' : done ? 'Проверить снова' : '▶ Запустить и сдать'}
        </button>
        <button className="btn" disabled={running} onClick={() => runTests(false)}>Только тесты</button>
        <span className="spacer" />
        <span className="faint">попыток: {s.attempts[task.id] ?? 0}</span>
      </div>

      {res && (
        <div className="test-out mt">
          {res.tests.map((t, i) => (
            <div key={i} className={t.pass ? 'pass' : 'fail'}>
              {t.pass ? '✓ PASS' : '✗ FAIL'} · {t.name}{t.msg && !t.pass ? ` — ${t.msg}` : ''}
            </div>
          ))}
          <div style={{ marginTop: 8, color: res.ok ? 'var(--accent)' : 'var(--danger)' }}>
            {res.ok ? '→ Все проверки пройдены. Мастерство темы обновлено.' : `→ Провалено: ${res.tests.filter(t => !t.pass).length}. Исправьте и повторите.`}
          </div>
        </div>
      )}

      <div className="divider" />
      <div className="row between">
        <b className="small">Подсказки (снижают награду: −10%, −25%, −50%)</b>
        <span className="faint">использовано: {hintsUsed}/3</span>
      </div>
      {hintList.slice(0, hint).map((hh, i) => (
        <div className="hint-box" key={i}><b>Подсказка {i + 1}.</b> {hh.replace(/^Подсказка \d \(([^)]+)\): /, '')}</div>
      ))}
      {hint < 3 && (
        <button className="btn sm mt" onClick={() => {
          setHint(h => h + 1);
          d({ t: 'hint', task: task.id });
          toast(`Подсказка ${hint + 1} открыта — штраф применится при сдаче`, 'warn');
        }}>
          Открыть подсказку {hint + 1}
        </button>
      )}
      {!hint && <div className="faint mt">Три уровня: направление → метод → почти решение. Студенты, решающие без третьего уровня, — целевые ≥ 70%.</div>}
    </div>
  );
}

export default function LessonPage() {
  const { moduleId = '', lessonId = '' } = useParams();
  const { s, d, addXp, toast } = useApp();
  const data = useMemo(() => getLesson(moduleId, lessonId), [moduleId, lessonId]);
  const [active, setActive] = useState('');

  if (!data) {
    return <Page><div className="empty"><div className="ic">📄</div><h3>Урок не найден</h3><Link to="/curriculum">К программе</Link></div></Page>;
  }
  const { mod, lesson } = data;
  const done = s.completed.includes(lesson.id);
  const heads = lesson.blocks.filter((b): b is Extract<Block, { t: 'h' }> => b.t === 'h');
  const mastery = s.mastery[mod.id] ?? 0;

  const complete = () => {
    d({ t: 'complete', lesson: lesson.id });
    d({ t: 'mastery', id: mod.id, v: Math.min(100, (s.mastery[mod.id] ?? 0) + Math.round(100 / mod.lessons.length)) });
    addXp(20, 'урок изучен');
  };

  const idx = mod.lessons.findIndex(l => l.id === lesson.id);
  const next = mod.lessons[idx + 1];

  return (
    <Page>
      <div className="faint mb">
        <Link to="/curriculum">Программа</Link> / <Link to={`/app/learn/${mod.id}`}>{mod.title}</Link> / {lesson.title}
      </div>

      <div className="row between mb">
        <div>
          <div className="row" style={{ gap: 8, marginBottom: 6 }}>
            <span className={`badge ${mod.track === 'backend' ? 'g' : 'p'}`}>{mod.title}</span>
            <span className="badge c">{lesson.minutes} мин</span>
            {lesson.task && <span className="badge w">задание {lesson.task.xp} XP</span>}
            {done && <span className="badge g">✓ пройден</span>}
          </div>
          <h1>{lesson.title}</h1>
        </div>
        <div style={{ minWidth: 200 }}>
          <div className="row between small" style={{ marginBottom: 6 }}>
            <span className="muted">Мастерство темы</span><b className="mono">{mastery}%</b>
          </div>
          <Progress v={mastery} />
        </div>
      </div>

      <div className="lesson-layout">
        <aside className="side">
          <div className="card" style={{ padding: 14 }}>
            <div className="panel-title">Содержание</div>
            <nav className="toc">
              {heads.map((b, i) => (
                <a key={i} href={`#h${i}`} className={active === `h${i}` ? 'on' : ''}
                   onClick={e => { e.preventDefault(); setActive(`h${i}`); document.getElementById(`h${i}`)?.scrollIntoView({ behavior: 'smooth' }); }}>
                  {b.text}
                </a>
              ))}
              {lesson.task && <a href="#task" onClick={e => { e.preventDefault(); document.getElementById('task')?.scrollIntoView({ behavior: 'smooth' }); }}>⚡ Задание</a>}
            </nav>
            <div className="divider" style={{ margin: '14px 0' }} />
            <div className="faint">
              Урок {idx + 1} из {mod.lessons.length} · модуль «{mod.title}»
            </div>
            <Link className="btn sm mt" to={`/app/learn/${mod.id}`}>← К модулю</Link>
          </div>

          <div className="card mt" style={{ padding: 14 }}>
            <div className="panel-title">Зеркало безопасности</div>
            <p className="small mb0">{mod.mirror}</p>
          </div>
        </aside>

        <article className="prose card">
          {lesson.blocks.map((b, i) => {
            switch (b.t) {
              case 'p': return <p key={i} dangerouslySetInnerHTML={{ __html: linkify(b.text) }} />;
              case 'h': return <h2 key={i} id={`h${lesson.blocks.slice(0, i).filter(x => x.t === 'h').length}`}>{b.text}</h2>;
              case 'code': return <pre key={i}><code>{b.code}</code></pre>;
              case 'list': return <ul key={i}>{b.items.map((x, j) => <li key={j} dangerouslySetInnerHTML={{ __html: linkify(x) }} />)}</ul>;
              case 'callout': return (
                <div key={i} className={`callout ${b.kind}`}>
                  <b>{b.title}</b>{b.text}
                </div>
              );
              case 'quiz': return <QuizBlock key={i} b={b} />;
              default: return null;
            }
          })}

          {!done && !lesson.task && (
            <div className="callout ok">
              <b>Готово?</b>
              <button className="btn primary sm" style={{ marginTop: 8 }} onClick={complete}>Отметить изученным (+20 XP)</button>
            </div>
          )}
          {done && (
            <div className="callout ok">
              <b>✓ Урок засчитан</b>
              Повторите тему через 14 дней — интервальное повторение закрепит мастерство до 100%.
            </div>
          )}

          <div className="row mt" style={{ justifyContent: 'space-between' }}>
            <Link to={`/app/learn/${mod.id}`} className="btn ghost">← Все уроки</Link>
            {next ? (
              <Link to={`/app/lesson/${mod.id}/${next.id}`} className="btn primary">Следующий: {next.title} →</Link>
            ) : (
              <Link to={`/app/labs`} className="btn primary">🧪 Лаборатория модуля →</Link>
            )}
          </div>
        </article>
      </div>

      {lesson.task && (
        <TaskPanel task={lesson.task} moduleId={mod.id} lessonId={lesson.id} lessonCount={mod.lessons.length} />
      )}
    </Page>
  );
}

function linkify(t: string) {
  return t
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
}
