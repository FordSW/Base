import React, { useState } from 'react';
import { Page } from '../components/chrome';
import { useApp } from '../store';
import { allModules, labTemplatesNoteless } from './authorData';

export default function Author() {
  const { toast, addXp } = useApp();
  const [tab, setTab] = useState<'lesson' | 'lab' | 'runner'>('lesson');
  const [title, setTitle] = useState('Аутентификация: сессии, JWT, OAuth2');
  const [mod, setMod] = useState(allModules[0].id);
  const [body, setBody] = useState(
    `## Что вы изучите

Сессии и токены, различие аутентификации и авторизации.

- Сессия на сервере: отзыв мгновенный
- JWT: короткий access + refresh с ротацией
- RBAC + проверка владения объектом

::: callout danger Зеркало безопасности
Брутфорс, подмена токена, session fixation, IDOR
:::

\`\`\`python
def get_note(note_id, user):
    note = db.get(Note, note_id)
    if note is None or note.user_id != user.id:
        raise HTTPException(404)
    return note
\`\`\`

? quiz Что вернуть при чужой заметке? | 403 | 404 | 200 | 500 | 1`
  );
  const [ver, setVer] = useState(3);
  const [published, setPublished] = useState(false);

  const [tmpl, setTmpl] = useState(0);
  const [testState, setTestState] = useState<'idle' | 'run' | 'pass' | 'fail'>('idle');

  const runTests = () => {
    setTestState('run');
    setTimeout(() => setTestState('pass'), 900);
  };

  return (
    <Page>
      <div className="row between mb">
        <div>
          <div className="kicker mono" style={{ color: 'var(--accent)', fontSize: 12.5 }}>КОНСОЛЬ АВТОРА</div>
          <h1>Редактор контента и лабораторий</h1>
          <p className="muted">Визуальный редактор уроков, конструктор лабораторий из шаблонов, тест-раннер автопроверки, предпросмотр, версии и согласование публикации.</p>
        </div>
        <div className="nav" style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 4, background: 'var(--panel)' }}>
          {(['lesson', 'lab', 'runner'] as const).map(t => (
            <a key={t} href="#" className={tab === t ? 'active' : ''} onClick={e => { e.preventDefault(); setTab(t); }}>
              {t === 'lesson' ? 'Урок' : t === 'lab' ? 'Лаборатория' : 'Тест-раннер'}
            </a>
          ))}
        </div>
      </div>

      {tab === 'lesson' && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'start' }}>
          <div className="card">
            <div className="panel-title">Исходник урока (Markdown + блоки)</div>
            <label className="lb">Название</label>
            <input className="f" value={title} onChange={e => setTitle(e.target.value)} />
            <label className="lb">Модуль</label>
            <select className="f" value={mod} onChange={e => setMod(e.target.value)}>
              {allModules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
            <label className="lb">Контент</label>
            <textarea className="f" style={{ minHeight: 320 }} value={body} onChange={e => setBody(e.target.value)} />
            <div className="row mt">
              <button className="btn sm" onClick={() => toast('Черновик сохранён')}>Сохранить черновик</button>
              <button className="btn sm" onClick={() => { setVer(v => v + 1); setPublished(false); toast(`Создана версия v${ver + 1}`); }}>Создать версию</button>
            </div>
          </div>

          <div className="card">
            <div className="row between">
              <div className="panel-title" style={{ margin: 0 }}>Предпросмотр</div>
              <span className="badge c">v{ver} {published ? '· опубликован' : '· черновик'}</span>
            </div>
            <div className="prose" style={{ fontSize: 14.5 }}>
              <h3 style={{ marginTop: 14 }}>{title}</h3>
              {body.split('\n').map((line, i) => {
                if (line.startsWith('## ')) return <h4 key={i} style={{ marginTop: 12 }}>{line.slice(3)}</h4>;
                if (line.startsWith('- ')) return <li key={i} className="small">{line.slice(2)}</li>;
                if (line.startsWith('::: callout')) {
                  const [, , kind, ...rest] = line.split(' ');
                  return <div key={i} className={`callout ${kind === 'danger' ? 'danger' : 'info'}`}><b>{rest.join(' ')}</b></div>;
                }
                if (line.startsWith('```')) return null;
                if (line.startsWith('? quiz')) {
                  const parts = line.split('|');
                  return (
                    <div key={i} className="quiz">
                      <div className="q">❓ {parts[0].slice(2).trim()}</div>
                      {parts.slice(1, -1).map((o, j) => <div key={j} className="opt">{String.fromCharCode(65 + j)}. {o.trim()}</div>)}
                    </div>
                  );
                }
                if (line.trim() === '' || line.startsWith('#')) return line.startsWith('#') ? <h4 key={i}>{line.replace(/^#+ /, '')}</h4> : null;
                return <p key={i} className="small">{line}</p>;
              })}
            </div>
            <div className="divider" />
            <div className="row between">
              <span className="faint">Согласование: методист → security-ревью → публикация</span>
              <button className="btn primary sm" disabled={published}
                onClick={() => { setPublished(true); addXp(0); toast('Урок отправлен на публикацию и принят'); }}>
                {published ? '✓ Опубликован' : 'Отправить на публикацию'}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'lab' && (
        <div className="grid g2">
          <div className="card">
            <div className="panel-title">Конструктор из шаблонов</div>
            <div className="stack" style={{ gap: 10 }}>
              {labTemplatesNoteless.map((t, i) => (
                <label key={t.id} className="check" style={{ border: `1.5px solid ${tmpl === i ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 10, padding: '10px 12px', background: 'var(--bg2)' }}>
                  <input type="radio" name="tmpl" checked={tmpl === i} onChange={() => setTmpl(i)} />
                  <span>
                    <b className="small">{t.name}</b>
                    <div className="faint">{t.tech} · {t.note}</div>
                  </span>
                </label>
              ))}
            </div>
            <button className="btn primary mt" onClick={() => toast('Шаблон склонирован в рабочее пространство')}>Создать лабораторию</button>
          </div>
          <div className="card">
            <div className="panel-title">Конфигурация среды</div>
            <pre><code>{`# docker-compose.yml (фрагмент)
services:
  target:
    image: secdev/${labTemplatesNoteless[tmpl].id}:v3
    networks: [ lab ]        # изолированная сеть
    cap_drop: [ ALL ]        # без привилегий
    read_only: true
    mem_limit: 256m
    cpus: 0.5
    timeout: 300s            # автоостановка

networks:
  lab:
    internal: true           # egress запрещён

# флаг генерируется на экземпляр:
# FLAG=SD{...} из /run/secrets (per-instance)`}</code></pre>
            <div className="callout sec"><b>Требования платформы</b>microVM для атакующих заданий, seccomp/AppArmor, запрет privileged, одноразовый токен доступа, журнал lab_events.</div>
          </div>
        </div>
      )}

      {tab === 'runner' && (
        <div className="card">
          <div className="row between">
            <div className="panel-title" style={{ margin: 0 }}>Тест-раннер автопроверки</div>
            <span className="badge c">pytest · linters · Semgrep · детектор состояния</span>
          </div>
          <div className="editor mt">
            <div className="editor-bar"><span>tests/test_task.py</span><span className="spacer" /><span>изолированный раннер · 0.5 vCPU · 10 c</span></div>
            <textarea readOnly value={`def test_no_eval_in_source(source):\n    assert "eval(" not in source\n\ndef test_whitelist_present(source):\n    assert any(op in source for op in "+-*/")\n\ndef test_returns_float():\n    assert isinstance(calc("2*(3+4)"), float)`} />
          </div>
          <div className="row mt">
            <button className="btn primary" disabled={testState === 'run'} onClick={runTests}>
              {testState === 'run' ? '⏳ Прогон…' : '▶ Запустить проверку'}
            </button>
            <span className="faint">Автор видит результат до публикации — студент получит его же за секунду в изоляции</span>
          </div>
          {testState === 'pass' && (
            <div className="test-out mt">
              <div className="pass">✓ PASS test_no_eval_in_source</div>
              <div className="pass">✓ PASS test_whitelist_present</div>
              <div className="pass">✓ PASS test_returns_float</div>
              <div style={{ color: 'var(--accent)', marginTop: 8 }}>3 passed in 0.42s · покрытие 92% · критических findings нет</div>
            </div>
          )}
        </div>
      )}
    </Page>
  );
}
