import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Page } from '../components/chrome';
import { levels, backendModules, securityModules, allModules } from '../data/curriculum';
import { trackB, bModules } from '../data/trackB';

const secondLang = 'С уровня 3 доступен второй язык: Go или Java/Kotlin. Для Go действует полноценный трек B «Go + DevSecOps» — 5 модулей, проекты P1–P5 и критерии приёмки.';

export default function Curriculum() {
  const [track, setTrack] = useState<'all' | 'backend' | 'security' | 'b'>('all');
  const mods = allModules.filter(m => track === 'all' || m.track === track);
  return (
    <Page>
      <div className="row between">
        <div>
          <div className="kicker mono" style={{ color: 'var(--accent)', fontSize: 12.5 }}>ПРОГРАММА</div>
          <h1>От нуля до специалиста: 6 уровней, 33 модуля</h1>
          <p className="muted" style={{ maxWidth: 760 }}>
            Уровни заканчиваются воротами (проект + экзамен в лаборатории). Мастерство темы считается по шкале 0–100%:
            засчитывается при 80% и повторной проверке через 14 дней. Слабые темы после каждого модуля формируют
            персональный план на неделю.
          </p>
        </div>
        <Link to="/test" className="btn primary">Определить стартовый уровень</Link>
      </div>

      <div className="levels mt mb">
        {levels.map(l => (
          <div className="level-card" key={l.n}>
            <div className="num">{l.n}</div>
            <div className="nm">{l.name}</div>
            <div className="dur">{l.dur} · 10 ч/нед</div>
            <div className="out">{l.out}</div>
            <div className="gate">🚪 {l.gate}</div>
          </div>
        ))}
      </div>

      <div className="row mb" style={{ marginTop: 10 }}>
        <div className="nav" style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 4, background: 'var(--panel)' }}>
          {(['all', 'backend', 'security', 'b'] as const).map(t => (
            <a key={t} href="#" className={track === t ? 'active' : ''} onClick={e => { e.preventDefault(); setTrack(t); }}>
              {t === 'all' ? 'Все модули' : t === 'backend' ? 'Backend' : t === 'security' ? 'Security и OSINT' : 'Трек B · Go + DevSecOps'}
            </a>
          ))}
        </div>
        <span className="faint">
          {track === 'b'
            ? `${bModules.length} модулей трека B · ${trackB.total} · второй язык с уровня 3`
            : `${mods.length} модулей · 5–8 уроков, 6–12 заданий, мини-тест, лабораторная работа и зеркало безопасности в каждом`}
        </span>
      </div>

      {track === 'b' ? (
        <>
          <div className="banner mb">
            <b>Трек B. Go → DevSecOps (AppSec-интеграция)</b> — {trackB.positioning.slice(0, 220)}…
            <div className="row mt">
              <Link to="/track-b" className="btn primary sm">Полная страница трека B →</Link>
              <Link to="/theory/go-essence" className="btn sm">Теория Go</Link>
              <Link to="/theory/cicd-gates" className="btn sm">CI/CD как quality gate</Link>
              <Link to="/theory/supply-chain" className="btn sm">Supply chain</Link>
            </div>
          </div>
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ width: 62 }}>М.</th>
                  <th style={{ width: 300 }}>Модуль</th>
                  <th>Практический минимум</th>
                  <th style={{ width: 130 }}>Срок</th>
                </tr>
              </thead>
              <tbody>
                {bModules.map(m => (
                  <tr key={m.n}>
                    <td><span className="badge g">{m.n}</span></td>
                    <td>
                      <b>{m.name}</b>
                      <div className="sub">{m.goal}</div>
                    </td>
                    <td className="small muted">{m.minimum}</td>
                    <td className="small mono">{m.weeks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid g4 mt">
            {bModules.map(m => (
              <div className="card" key={m.n} style={{ padding: 15 }}>
                <div className="row between">
                  <span className="badge g">Модуль {m.n}</span>
                  <span className="faint mono">{m.weeks}</span>
                </div>
                <div className="tag-row mt">{m.tools?.map(t => <span className="pill" key={t}>{t}</span>)}</div>
              </div>
            ))}
            <div className="card" style={{ padding: 15, borderColor: 'color-mix(in srgb, var(--accent) 50%, transparent)' }}>
              <b className="small">Проекты P1–P5</b>
              <div className="faint">CRUD → защищённый API → CI/CD → distroless+cosign+SBOM. Каждый с разделом «Security considerations».</div>
            </div>
          </div>
        </>
      ) : (
      <div className="table-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th style={{ width: 62 }}>Ур.</th>
              <th>Модуль</th>
              <th>Ключевые темы</th>
              <th style={{ width: 250 }}>🔍 Зеркало безопасности</th>
              <th style={{ width: 190 }}>Лаборатория</th>
            </tr>
          </thead>
          <tbody>
            {mods.map(m => (
              <tr key={m.id}>
                <td><span className={`badge ${m.track === 'backend' ? 'g' : 'p'}`}>{m.level}</span></td>
                <td>
                  <Link to={`/app/learn/${m.id}`} style={{ fontWeight: 650 }}>{m.title}</Link>
                  <div className="sub">{m.lessons.length} урока · {m.track === 'backend' ? 'Backend' : 'Security'}</div>
                </td>
                <td>
                  <div className="tag-row">{m.topics.map(t => <span className="pill" key={t}>{t}</span>)}</div>
                </td>
                <td className="small">{m.mirror}</td>
                <td className="small muted">{m.lab}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      <div className="grid g2 mt">
        <div className="card">
          <h3>Правила прохождения</h3>
          <ul className="small muted" style={{ margin: 0, paddingLeft: 18 }}>
            <li>Мастерство ≥ 80% + повторная проверка через 14 дней (интервальное повторение).</li>
            <li>Диагностика слабых мест после каждого модуля → персональный план на неделю.</li>
            <li>Заморозка прогресса до 60 дней без потери данных; через 12 месяцев без входа лаборатории архивируются.</li>
            <li>Два трека параллельно, общие модули засчитываются в оба.</li>
          </ul>
        </div>
        <div className="card">
          <h3>Возрастные ограничения</h3>
          <p className="small muted">
            До 18 лет доступны уровни 0–2 и CTF в учебных песочницах. Атакующие лаборатории уровня 3+ требуют
            подтверждённого согласия законного представителя. {secondLang}
          </p>
          <div className="tag-row">
            <span className="badge w">до 18: ур. 0–2</span>
            <span className="badge d">ур. 3+: согласие представителя</span>
          </div>
        </div>
      </div>
    </Page>
  );
}
