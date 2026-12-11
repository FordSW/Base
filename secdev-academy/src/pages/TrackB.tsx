import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Page } from '../components/chrome';
import {
  trackB, results, audience, bModules, pipelineStages, toolTable,
  projects, dod, schedule, sources, recommendations,
} from '../data/trackB';

/* ——— интерактив: сборщик security.yml ——— */
function PipelineBuilder() {
  const [on, setOn] = useState<Record<string, boolean>>(
    Object.fromEntries(pipelineStages.map(s => [s.id, s.required]))
  );
  const [run, setRun] = useState<null | { ok: boolean; lines: string[] }>(null);
  const [vuln, setVuln] = useState(false);

  const enabled = pipelineStages.filter(s => on[s.id]);
  const missingReq = pipelineStages.filter(s => s.required && !on[s.id]);

  const yaml = [
    'name: security',
    'on: [push, pull_request]',
    'jobs:',
    '  gate:',
    '    runs-on: ubuntu-latest',
    '    steps:',
    ...enabled.map(s => s.id === 'sign' || s.id === 'sarif'
      ? `      - name: ${s.name}\n        uses: ${s.tool.includes('cosign') ? 'sigstore/cosign-installer@3f9c7a8d… (pin-by-SHA)' : 'github/codeql-action/upload-sarif@b7e0b5b… (pin-by-SHA)'}`
      : s.id === 'build'
        ? `      - name: ${s.name}\n        run: docker build -t app:${'{github.sha}'} .`
        : `      - name: ${s.name}\n        run: ${s.tool.split(' ')[0]} ${s.tool.split(' ').slice(1).join(' ')}`),
  ].join('\n');

  const simulate = () => {
    if (missingReq.length) {
      setRun({
        ok: false,
        lines: [
          '✗ job gate FAILED',
          ...missingReq.map(m => `  ✗ quality gate отсутствует: ${m.name} (${m.tool})`),
          '  → мерж заблокирован: обязательная стадия не настроена',
        ],
      });
      return;
    }
    if (vuln) {
      const caught: string[] = [];
      if (on['secrets']) caught.push('  ✗ Gitleaks: hardcoded AWS key → findings/secret (block: pre-commit + CI)');
      if (on['lint']) caught.push('  ✗ gosec G204: command injection (exec.Command с sh -c) → HIGH');
      if (on['scan']) caught.push('  ✗ Trivy: CRITICAL CVE в образе → --exit-code 1');
      setRun({
        ok: false,
        lines: [
          '✗ job gate FAILED — «красный» прогон (DoD п.3)',
          ...caught.length ? caught : ['  ✗ уязвимость обнаружена, но ни одна стадия её не ловит — гейт недостаточен'],
          '  → мерж заблокирован: пайплайн реально работает',
        ],
      });
      return;
    }
    setRun({
      ok: true,
      lines: [
        '✓ lint/gosec … passed',
        '✓ go test -race ./... … passed',
        '✓ govulncheck ./... … no called vulnerabilities',
        '✓ gitleaks detect … no leaks',
        '✓ docker build + trivy image … no HIGH/CRITICAL with fix',
        ...(on['sign'] ? ['✓ cosign sign … signature stored in OCI registry'] : []),
        ...(on['sarif'] ? ['✓ sarif uploaded → Security Dashboard'] : []),
        '✓ job gate PASSED — «зелёный» прогон',
      ],
    });
  };

  return (
    <div className="card">
      <div className="row between">
        <div className="panel-title" style={{ margin: 0 }}>🔧 Интерактив: соберите свой security.yml</div>
        <span className={`badge ${missingReq.length ? 'd' : 'g'}`}>
          {missingReq.length ? `нет стадий: ${missingReq.length}` : 'все обязательные стадии на месте'}
        </span>
      </div>

      <div className="grid g2 mt" style={{ gap: 10 }}>
        {pipelineStages.map(s => (
          <label key={s.id} className="check"
            style={{
              border: `1.5px solid ${on[s.id] ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 10, padding: '9px 12px', background: 'var(--bg2)', alignItems: 'center',
            }}>
            <input type="checkbox" checked={on[s.id]}
              onChange={e => { setOn(v => ({ ...v, [s.id]: e.target.checked })); setRun(null); }} />
            <span style={{ flex: 1 }}>
              <b className="small">{s.n}. {s.name}</b>
              <div className="faint mono" style={{ fontSize: 11.5 }}>{s.tool}</div>
            </span>
            <span className={`badge ${s.required ? 'w' : 'c'}`}>{s.required ? 'обяз.' : 'опц.'}</span>
          </label>
        ))}
      </div>

      <div className="grid mt" style={{ gridTemplateColumns: '1fr 1fr', gap: 14, alignItems: 'start' }}>
        <div>
          <div className="panel-title">Генерируемый workflow</div>
          <pre style={{ maxHeight: 300 }}><code>{yaml}</code></pre>
        </div>
        <div>
          <div className="panel-title">Прогон</div>
          <div className="test-out" style={{ minHeight: 160, whiteSpace: 'pre-wrap' }}>
            {run
              ? run.lines.map((l, i) => (
                <div key={i} className={l.trim().startsWith('✓') ? 'pass' : 'fail'}>{l}</div>
              ))
              : <span className="faint">Нажмите «Прогнать пайплайн». Все сторонние actions закреплены по SHA.</span>}
          </div>
          <div className="row mt">
            <button className="btn primary sm" onClick={simulate}>▶ Прогнать пайплайн</button>
            <button className="btn sm" onClick={() => { setVuln(v => !v); setRun(null); }}>
              {vuln ? '↩ Убрать уязвимость' : '💉 Внести уязвимость (hardcoded key)'}
            </button>
          </div>
          <p className="faint mt mb0">
            {vuln
              ? 'В код добавлен hardcoded AWS-ключ и exec.Command с sh -c. Пайплайн обязан покраснеть — это критерий DoD п.3.'
              : 'Демонстрация «красного» и «зелёного» прогонов — обязательное требование ТЗ.'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ——— интерактив: pin-by-SHA ——— */
function PinBySha() {
  const lines = [
    { org: 'aquasecurity', act: 'trivy-action', tag: '0.28.0' },
    { org: 'gitleaks', act: 'gitleaks-action', tag: 'v2' },
    { org: 'sigstore', act: 'cosign-installer', tag: 'v3' },
    { org: 'github', act: 'codeql-action', tag: 'v3' },
  ];
  const [pinned, setPinned] = useState(false);
  const sha = (s: string) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    let out = '';
    for (let i = 0; i < 5; i++) { h = Math.imul(h ^ (h >>> 13), 0x27d4eb2d) >>> 0; out += h.toString(16).padStart(8, '0'); }
    return out.slice(0, 40);
  };

  return (
    <div className="card">
      <div className="row between">
        <div className="panel-title" style={{ margin: 0 }}>⚓ Интерактив: pin-by-SHA в workflow</div>
        <button className={`btn sm ${pinned ? '' : 'primary'}`} onClick={() => setPinned(p => !p)}>
          {pinned ? '↩ Вернуть теги (небезопасно)' : 'Закрепить все по SHA'}
        </button>
      </div>
      <pre className="mt"><code>
        {lines.map(l => (
          <div key={l.act}>
            <span className="k">- uses:</span>{' '}
            <span className="s">{l.org}/{l.act}@</span>
            <span className={pinned ? 'n' : 'err'} style={pinned ? {} : { color: '#f87171', textDecoration: 'line-through' }}>
              {pinned ? sha(l.org + l.act) : l.tag}
            </span>
            {!pinned && <span className="c">  ← mutable tag: содержимое может переписать владелец (или атакующий)</span>}
            {pinned && <span className="c">  ← код зафиксирован навсегда, ревью = фактический запускаемый код</span>}
          </div>
        ))}
      </code></pre>
      <div className={`callout ${pinned ? 'ok' : 'danger'} mb0`}>
        <b>{pinned ? '✓ Workflow закреплён' : '⚠ Пока используются теги'}</b>
        {pinned
          ? 'Каждый сторонний action ссылается на полный commit SHA: переписать содержимое нельзя, ревью покрывает именно тот код, который выполняется.'
          : 'Март 2026: GitHub Action aquasecurity/trivy-action скомпрометирован — ~12 часов в релиз внедрялся credential stealer. Mutable tag (@latest/@main/@v1) означает, что проверенный вами код и запускаемый — могут разойтисись.'}
      </div>
    </div>
  );
}

/* ——— интерактив: DoD ——— */
function DodChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const done = dod.filter(d => checked[d.id]).length;
  const all = done === dod.length;
  return (
    <div className="card">
      <div className="row between">
        <div className="panel-title" style={{ margin: 0 }}>✅ Definition of Done — чек-лист приёмки</div>
        <span className={`badge ${all ? 'g' : 'w'}`}>{done} / {dod.length}</span>
      </div>
      <div className="stack mt" style={{ gap: 10 }}>
        {dod.map(d => (
          <label key={d.id} className="check"
            style={{
              border: `1.5px solid ${checked[d.id] ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 10, padding: '11px 14px', background: 'var(--bg2)',
            }}>
            <input type="checkbox" checked={!!checked[d.id]}
              onChange={e => setChecked(v => ({ ...v, [d.id]: e.target.checked }))} />
            <span>
              <span className={`badge ${checked[d.id] ? 'g' : 'c'}`}>{d.cat}</span>
              <div className="small" style={{ marginTop: 5 }}>{d.text}</div>
            </span>
          </label>
        ))}
      </div>
      {all && (
        <div className="callout ok mt mb0">
          <b>🎉 Все критерии выполнены — трек B завершён</b>
          Портфолио из 4–5 проектов (P1–P4 обязательно, P5 опционально), каждый с разделом
          «Security considerations» / SECURITY.md. Можно двигаться к уровням 3–4 общей программы
          или к позициям Junior Go Backend / DevSecOps / AppSec.
        </div>
      )}
    </div>
  );
}

export default function TrackB() {
  return (
    <Page>
      {/* шапка */}
      <div className="card mb" style={{ background: 'linear-gradient(135deg, color-mix(in srgb, var(--accent) 8%, var(--panel)), var(--panel))' }}>
        <div className="row between">
          <div>
            <div className="row" style={{ gap: 8, marginBottom: 8 }}>
              <span className="badge g">ТРЕК B</span>
              <span className="badge c">{trackB.total}</span>
              <span className="badge p">{trackB.tempo}</span>
            </div>
            <h1 style={{ marginBottom: 6 }}>Go → DevSecOps (AppSec-интеграция)</h1>
            <p className="muted" style={{ maxWidth: 760, marginBottom: 10 }}>
              Последовательное освоение backend-разработки на Go с одновременным встраиванием безопасности
              в код, контейнеры и CI/CD-пайплайн. <b>Проверки безопасности — блокирующий quality gate,
              а не декоративный шаг.</b>
            </p>
            <div className="tag-row">
              {trackB.roles.map(r => <span className="pill" key={r}>🎯 {r}</span>)}
            </div>
          </div>
          <div className="row">
            <a href="#modules" className="btn primary">Модули трека</a>
            <Link to="/theory/go-essence" className="btn">Теория Go</Link>
          </div>
        </div>
      </div>

      {/* §1 позиционирование */}
      <div className="grid g2 mb">
        <div className="card">
          <div className="panel-title">1.2 Ключевая идея</div>
          <p className="small mb0">{trackB.positioning}</p>
        </div>
        <div className="card">
          <div className="panel-title">2.1 Цель</div>
          <p className="small">{trackB.goal}</p>
          <div className="callout sec mb0"><b>Связность трека</b>То, что изучается как backend (Go-сервис), напрямую переиспользуется в DevSecOps-практике (тот же язык у Trivy, cosign, govulncheck).</div>
        </div>
      </div>

      {/* §2 результаты */}
      <h3>2.2 Результаты обучения — проверяемые артефакты</h3>
      <div className="table-wrap mb">
        <table className="tbl">
          <thead><tr><th style={{ width: 60 }}>№</th><th>Результат</th><th style={{ width: 260 }}>Проверяемый артефакт</th></tr></thead>
          <tbody>
            {results.map(r => (
              <tr key={r.id}>
                <td><span className="badge g mono">{r.id}</span></td>
                <td className="small">{r.text}</td>
                <td className="small muted mono">{r.artifact}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* §3 аудитория */}
      <div className="grid g2 mb">
        <div className="card">
          <div className="panel-title">3. Целевая аудитория и предварительные требования</div>
          <dl className="kv">
            {audience.map(a => (
              <React.Fragment key={a.p}>
                <dt>{a.p}</dt><dd className="small">{a.r}</dd>
              </React.Fragment>
            ))}
          </dl>
        </div>
        <div className="card">
          <div className="panel-title">Теория для подготовки</div>
          <div className="stack" style={{ gap: 8 }}>
            <Link to="/theory/go-essence" className="small">🚀 Go: язык инфраструктурной безопасности</Link>
            <Link to="/theory/cicd-gates" className="small">🚦 CI/CD как quality gate</Link>
            <Link to="/theory/supply-chain" className="small">⛓ Supply chain: компрометации и контрмеры</Link>
            <Link to="/theory/appsec" className="small">🔐 AppSec: OWASP Top 10 2025 и SDL</Link>
            <Link to="/theory/blue-team" className="small">🛡 Blue Team: от логов до реагирования</Link>
          </div>
        </div>
      </div>

      {/* §4 модули */}
      <h3 id="modules">4. Структура трека: 5 последовательных модулей</h3>
      <p className="muted small">Переход к следующему модулю допускается только после выполнения практического минимума предыдущего.</p>
      <div className="stack mb">
        {bModules.map(m => (
          <div className="card" key={m.n}>
            <div className="row between">
              <div className="row" style={{ gap: 12 }}>
                <span className="avatar" style={{ width: 44, height: 44, fontSize: 18, borderRadius: 12 }}>{m.n}</span>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18 }}>Модуль {m.n}. {m.name}</h3>
                  <div className="faint">{m.weeks} · {m.goal}</div>
                </div>
              </div>
              <div className="tag-row">{m.tools?.map(t => <span className="pill" key={t}>{t}</span>)}</div>
            </div>
            <div className="table-wrap mt" style={{ borderRadius: 10 }}>
              <table className="tbl" style={{ minWidth: 600 }}>
                <thead><tr><th style={{ width: 190 }}>Тема</th><th>Содержание</th><th style={{ width: 300 }}>Практика / инструменты</th></tr></thead>
                <tbody>
                  {m.rows.map(r => (
                    <tr key={r.topic}>
                      <td><b className="small">{r.topic}</b></td>
                      <td className="small muted">{r.content}</td>
                      <td className="small">{r.practice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={`callout ${m.n === 3 ? 'danger' : 'info'} mt mb0`}>
              <b>Практический минимум модуля {m.n}</b>{m.minimum}
            </div>
          </div>
        ))}
      </div>

      {/* §3.1–3.4 пайплайн */}
      <h3>3. DevSecOps: архитектура пайплайна и инструменты</h3>
      <div className="diagram mb">
        <div className="panel-title">3.1 Минимальная последовательность стадий для Go-сервиса</div>
        <div className="flow" style={{ minWidth: 900 }}>
          {pipelineStages.map((s, i) => (
            <React.Fragment key={s.id}>
              {i > 0 && <div className="arr">→</div>}
              <div className={`node ${s.required ? 'green' : 'blue'}`}>
                <b>{s.n}. {s.name}</b>
                <span className="t mono" style={{ fontSize: 10.5 }}>{s.tool}</span>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      <PipelineBuilder />

      <div className="mt mb">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th style={{ width: 110 }}>Слой</th><th style={{ width: 240 }}>Инструмент</th><th>Что проверяет</th><th style={{ width: 260 }}>Критерий прохождения</th></tr></thead>
            <tbody>
              {toolTable.map(t => (
                <tr key={t.tool}>
                  <td><span className="badge c">{t.layer}</span></td>
                  <td className="mono small">{t.tool}</td>
                  <td className="small muted">{t.check}</td>
                  <td className="small">{t.crit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* §3.3 supply chain */}
      <div className="banner danger mb">
        <b>⚠ 3.3 Обязательное предупреждение по supply chain (критично для 2026):</b>
        в марте 2026 года GitHub Action <span className="mono">aquasecurity/trivy-action</span> был
        скомпрометирован в ходе supply chain атаки: в течение ~12 часов внедрялся credential stealer.
        Требование ТЗ: любой сторонний GitHub Action закрепляется по <b>полному commit SHA</b>,
        а не по тегу (<span className="mono">@latest, @main, @v1</span>). То же — для cosign-actions
        и любых security-инструментов в CI. Обучающийся должен объяснить, почему mutable tag — риск,
        и продемонстрировать pin-by-SHA в своём workflow.
      </div>

      <PinBySha />

      {/* §5 проекты */}
      <h3 className="mt">5. Практические проекты (портфолио)</h3>
      <div className="table-wrap mb">
        <table className="tbl">
          <thead><tr><th style={{ width: 50 }}>№</th><th style={{ width: 260 }}>Проект</th><th>Состав</th><th style={{ width: 160 }}>Компетенции</th><th style={{ width: 90 }}>Обязателен</th></tr></thead>
          <tbody>
            {projects.map(p => (
              <tr key={p.id}>
                <td><span className="badge g mono">{p.id}</span></td>
                <td><b className="small">{p.name}</b></td>
                <td className="small muted">{p.comp}</td>
                <td className="small">{p.mods}</td>
                <td>{p.req ? <span className="badge g">да</span> : <span className="badge">нет</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="callout info mb">
        <b>Обязательное требование ко всем проектам</b>
        Каждый проект — отдельный репозиторий (или монорепо с тегами). README содержит раздел
        <b> «Security considerations»</b>: перечислены реализованные контроли и указано, каким категориям
        OWASP Top 10 2025 они соответствуют.
      </div>

      {/* §6 DoD */}
      <h3>6. Критерии приёмки трека (Definition of Done)</h3>
      <div className="mb"><DodChecklist /></div>

      {/* §7 график */}
      <div className="grid g2 mb">
        <div>
          <h3>7. Рекомендуемый график (12–15 ч/нед)</h3>
          <div className="table-wrap">
            <table className="tbl" style={{ minWidth: 0 }}>
              <thead><tr><th>Этап</th><th>Модуль</th><th>Длительность</th><th>Артефакт</th></tr></thead>
              <tbody>
                {schedule.map(s => (
                  <tr key={s.stage}>
                    <td className="mono">{s.stage}</td>
                    <td className="small">{s.module}</td>
                    <td className="small mono">{s.dur}</td>
                    <td className="small muted">{s.art}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={2}><b>Итого</b></td>
                  <td className="mono" style={{ color: 'var(--accent)' }}>{trackB.total}</td>
                  <td className="small">Портфолио из 4–5 проектов</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h3>9. Рекомендации по организации обучения</h3>
          <div className="stack" style={{ gap: 10 }}>
            {recommendations.map((r, i) => (
              <div className="card" key={i} style={{ padding: 14 }}>
                <b className="small">{i + 1}. {r.t}</b>
                <div className="faint">{r.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* §8 источники */}
      <h3>8. Ключевые источники и инструменты</h3>
      <div className="table-wrap">
        <table className="tbl">
          <thead><tr><th style={{ width: 260 }}>Назначение</th><th style={{ width: 300 }}>Источник / инструмент</th><th>Примечание</th></tr></thead>
          <tbody>
            {sources.map(s => (
              <tr key={s.src}>
                <td className="small">{s.use}</td>
                <td className="mono small" style={{ color: 'var(--cyan)' }}>{s.src}</td>
                <td className="small muted">{s.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="banner ok mt">
        <b>Связь с общей программой:</b> трек B закрывает выбор «второй язык с уровня 3» (Go) и ведёт к
        результатам R1–R5, которые засчитываются как проекты уровня 3–4 направлений Backend и AppSec.
        Продолжение: <Link to="/theory/appsec">теория AppSec</Link> · <Link to="/curriculum">общая программа</Link> ·{' '}
        <Link to="/app/labs">лаборатории</Link>.
      </div>
    </Page>
  );
}
