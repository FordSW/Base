import React from 'react';
import { NavLink, Navigate, Routes, Route, Link } from 'react-router-dom';
import { Page } from '../components/chrome';
import { apiGroups, stack, dataModel, securityAreas, roadmap, team, risks, nfr, productMetrics } from '../data/ops';

const nav = [
  ['/docs/architecture', 'Архитектура'],
  ['/docs/api', 'Внутренний API'],
  ['/docs/data', 'Модель данных'],
  ['/docs/security', 'Безопасность'],
  ['/docs/metrics', 'Нефункциональные и метрики'],
  ['/docs/roadmap', 'Дорожная карта и команда'],
  ['/docs/legal', 'Право и этика'],
];

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Page>
      <div className="docs-layout">
        <aside className="docs-nav">
          <div className="panel-title">Документация</div>
          {nav.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>
          ))}
        </aside>
        <div className="doc-body">{children}</div>
      </div>
    </Page>
  );
}

function Architecture() {
  return (
    <>
      <h1>Архитектура платформы</h1>
      <p className="muted">
        Два контура. Студент работает только с продуктовым контуром. Лабораторный контур создаёт оркестратор по запросу,
        выдаёт одноразовый токен доступа и возвращает в продуктовый контур только результат: флаги, снимок состояния и журнал.
      </p>

      <div className="diagram">
        <div className="panel-title">Продуктовый контур</div>
        <div className="flow">
          <div className="node green"><b>Клиент</b><span className="t">React/Next.js, PWA, Monaco, xterm.js</span></div>
          <div className="arr">→</div>
          <div className="node blue"><b>API Gateway</b><span className="t">TLS 1.3, rate limit, RBAC</span></div>
          <div className="arr">→</div>
          <div className="node"><b>Монолит FastAPI</b><span className="t">auth, content, progress, CTF, reviews</span></div>
          <div className="arr">→</div>
          <div className="node purple"><b>Данные</b><span className="t">PostgreSQL 16 · Redis · Kafka · ClickHouse · S3</span></div>
        </div>
        <div className="panel-title" style={{ marginTop: 20 }}>Лабораторный контур (изолирован)</div>
        <div className="flow">
          <div className="node"><b>Оркестратор (Go)</b><span className="t">очередь запросов, выбор узла</span></div>
          <div className="arr">→</div>
          <div className="node blue"><b>Kubernetes / KVM</b><span className="t">Firecracker microVM, containerd, WireGuard</span></div>
          <div className="arr">→</div>
          <div className="node green"><b>Мишени</b><span className="t">code sandbox · vulnerable target · range · SOC</span></div>
          <div className="arr">→</div>
          <div className="node purple"><b>Результат</b><span className="t">флаги, снимок, журнал → продукт</span></div>
        </div>
        <p className="faint mt" style={{ marginBottom: 0 }}>
          Ни одного маршрута из лабораторного контура в production-сеть; egress запрещён по умолчанию.
        </p>
      </div>

      <h3>Стек</h3>
      <div className="table-wrap">
        <table className="tbl">
          <thead><tr><th style={{ width: 200 }}>Слой</th><th>Технологии</th></tr></thead>
          <tbody>{stack.map(s => <tr key={s.layer}><td><b>{s.layer}</b></td><td className="mono small">{s.tech}</td></tr>)}</tbody>
        </table>
      </div>

      <h3>Подход к реализации</h3>
      <p className="muted">
        Старт с модульного монолита на Python (FastAPI) и выделенного сервиса лабораторий на Go. Модули выделяются
        в отдельные сервисы по нагрузке и по границам команд, а не заранее. Развёртывание: IaC, blue-green, откат ≤ 10 мин,
        окружения dev/stage/prod, подписанные образы (Cosign), Argo CD.
      </p>
    </>
  );
}

function Api() {
  return (
    <>
      <h1>Внутренний API</h1>
      <p className="muted">REST + WebSocket, OpenAPI 3.1. Каждый метод имеет схему, лимиты, коды ошибок (RFC 9457), примеры, автотесты контракта и покрытие тестами безопасности.</p>
      {apiGroups.map(g => (
        <div key={g.group} className="table-wrap mb">
          <table className="tbl" style={{ minWidth: 500 }}>
            <thead><tr><th style={{ width: 70 }}>{g.group}</th><th style={{ width: 320 }}>Метод</th><th>Особенности</th></tr></thead>
            <tbody>
              {g.methods.map(mm => (
                <tr key={mm.p}>
                  <td><span className={`badge ${mm.m === 'GET' ? 'g' : mm.m === 'WS' ? 'p' : 'c'}`}>{mm.m}</span></td>
                  <td className="mono small">{mm.p}</td>
                  <td className="small muted">{mm.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <div className="callout info"><b>Коды ошибок</b>Единый формат RFC 9457 (problem+json): type, title, status, detail, instance. Ошибки авторизации — 401, прав — 403, владения объектом — 404 (без оракула существования id).</div>
    </>
  );
}

function DataModel() {
  return (
    <>
      <h1>Модель данных</h1>
      <p className="muted">
        Основное хранилище — PostgreSQL 16; события и аналитика — ClickHouse; кэш и очереди — Redis; файлы — S3;
        поиск — OpenSearch. Первичные ключи UUIDv7, мягкое удаление, created_at/updated_at везде.
      </p>
      <div className="table-wrap">
        <table className="tbl">
          <thead><tr><th style={{ width: 150 }}>Группа</th><th>Сущности</th><th style={{ width: 300 }}>Правила</th></tr></thead>
          <tbody>{dataModel.map(d => (
            <tr key={d.g}><td><b>{d.g}</b></td><td className="mono small">{d.e}</td><td className="small muted">{d.r}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <h3>Правила данных</h3>
      <ul className="muted small">
        <li>Персональные данные шифруются на уровне полей; неактивные аккаунты — 3 года, удаление по запросу ≤ 30 дней.</li>
        <li>Выгрузка всех данных пользователя одним архивом.</li>
        <li>Для аналитики используются обезличенные идентификаторы.</li>
        <li>Миграции только вперёд, проверка на стенде с копией структуры, без блокировок таблиц.</li>
        <li>audit_log неизменяем и подписывается хэш-цепочкой.</li>
      </ul>
    </>
  );
}

function Security() {
  return (
    <>
      <h1>Безопасность самой платформы</h1>
      <p className="muted">Платформа, которая учит взлому, — приоритетная мишень. Безопасность закладывается как требование первого класса и сама служит учебным примером.</p>
      <div className="table-wrap">
        <table className="tbl">
          <thead><tr><th style={{ width: 220 }}>Область</th><th>Требования</th></tr></thead>
          <tbody>{securityAreas.map(a => <tr key={a.a}><td><b>{a.a}</b></td><td className="small">{a.r}</td></tr>)}</tbody>
        </table>
      </div>
      <h3>Регулярные проверки</h3>
      <ul className="muted small">
        <li>Внешний пентест раз в полгода; ежеквартальные red-team-учения на собственной платформе.</li>
        <li>Ежедневное автосканирование; ночные автотесты изоляции лабораторий.</li>
        <li>Ежегодный аудит соответствия (152-ФЗ и ISO 27001 как ориентир).</li>
      </ul>
      <div className="grid g4 mt">
        {[['≤ 15 мин', 'обнаружение инцидента'], ['≤ 1 ч', 'локализация'], ['≤ 15 мин', 'RPO'], ['≤ 2 ч', 'RTO']].map(([v, k]) => (
          <div className="stat" key={k}><div className="v">{v}</div><div className="k">{k}</div></div>
        ))}
      </div>
      <div className="banner mt">
        <b>Bug Bounty:</b> публичная программа ответственного раскрытия с наградами и сроком ответа ≤ 72 ч.
        Найденные студентами уязвимости самой платформы также принимаются по этой процедуре.
      </div>
    </>
  );
}

function Metrics() {
  return (
    <>
      <h1>Нефункциональные требования и метрики</h1>
      <div className="table-wrap mb">
        <table className="tbl">
          <thead><tr><th style={{ width: 220 }}>Параметр</th><th>Требование</th></tr></thead>
          <tbody>{nfr.map(n => <tr key={n.p}><td><b>{n.p}</b></td><td className="small">{n.v}</td></tr>)}</tbody>
        </table>
      </div>
      <h3>Продуктовые метрики</h3>
      <div className="grid g2">
        {productMetrics.map(m => (
          <div className="card" key={m.m} style={{ padding: 15 }}>
            <b>{m.m}</b>
            <div className="small muted">{m.v}</div>
          </div>
        ))}
      </div>
    </>
  );
}

function Roadmap() {
  return (
    <>
      <h1>Дорожная карта, команда и риски</h1>
      <p className="muted">5 фаз, 4 ворота. Следующая фаза не начинается, пока не пройдены ворота предыдущей; ворота после фазы 2 блокируют запуск сетевых полигонов.</p>
      <div className="stack">
        {roadmap.map(r => (
          <div className="card" key={r.ph}>
            <div className="phase">
              <div>
                <div className="pl">{r.ph}</div>
                <div className="faint">{r.months}</div>
              </div>
              <div>
                <b>{r.title}</b>
                <ul className="small muted" style={{ margin: '6px 0 8px', paddingLeft: 18 }}>
                  {r.items.map(i => <li key={i}>{i}</li>)}
                </ul>
                <div className="gate-line">🚪 {r.gate}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h3>Команда (оценка для фаз 1–3)</h3>
      <div className="table-wrap">
        <table className="tbl">
          <thead><tr><th style={{ width: 280 }}>Роль</th><th style={{ width: 90 }}>Чел.</th><th>Задача</th></tr></thead>
          <tbody>{team.map(t => <tr key={t.role}><td><b>{t.role}</b></td><td className="mono">{t.n}</td><td className="small muted">{t.task}</td></tr>)}</tbody>
        </table>
      </div>

      <h3>Главные риски</h3>
      <div className="table-wrap">
        <table className="tbl">
          <thead><tr><th style={{ width: 340 }}>Риск</th><th>Мера</th></tr></thead>
          <tbody>{risks.map(r => <tr key={r.r}><td><b>{r.r}</b></td><td className="small muted">{r.m}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}

function Legal() {
  return (
    <>
      <h1>Право и этика</h1>
      <p className="muted">
        Перед первым доступом к атакующим лабораториям студент проходит обязательный модуль «Право и этика»
        и принимает кодекс поведения. Контент и функции согласуются с юристом до запуска.
      </p>

      <div className="banner danger">
        <b>Ключевые положения для РФ (требуют юридической проверки):</b>
        <ul style={{ margin: '8px 0 0 18px', padding: 0 }} className="small">
          <li>УК РФ, глава 28 (ст. 272–274.1): неправомерный доступ, вредоносные программы, воздействие на КИИ — границы и последствия разбираются на примерах.</li>
          <li>152-ФЗ о персональных данных: хранение на территории РФ, уведомление Роскомнадзора, политика обработки, согласия.</li>
          <li>Закон о защите детей и возрастная маркировка контента.</li>
          <li>Авторское право на контент и пользовательские работы; лицензия на портфолио-материалы.</li>
        </ul>
      </div>

      <h3>Кодекс поведения студента</h3>
      <ul className="muted">
        <li>Атаки только на мишени платформы и разрешённые программы Bug Bounty с письменным правилом участия.</li>
        <li>Запрет использования полученных навыков против третьих лиц; нарушение → блокировка и отзыв сертификатов.</li>
        <li>Ответственное раскрытие найденных уязвимостей, включая уязвимости самой платформы.</li>
      </ul>

      <h3>Этика OSINT</h3>
      <ul className="muted">
        <li>Только открытые данные, уважение приватности, запрет сталкинга и деанонимизации частных лиц.</li>
        <li>Обязательная проверка достоверности перед выводами.</li>
        <li>Учебные кейсы используют вымышленные персоны, созданные платформой, и общедоступные организационные данные. Реальные цели в заданиях не используются.</li>
      </ul>

      <h3>Журналирование и вредоносный код</h3>
      <ul className="muted">
        <li>Действия в атакующих лабораториях журналируются; студент уведомлён об этом при согласии. Хранение — 12 месяцев, доступ у службы безопасности и по запросу уполномоченных органов.</li>
        <li>Образцы вредоносного кода хранятся только в изолированном хранилище лабораторий, не выгружаются и запускаются исключительно в одноразовых VM без доступа в сеть.</li>
      </ul>

      <div className="banner ok mt">
        <b>Проверка подлинности сертификата:</b> QR ведёт на публичную страницу верификации
        (<span className="mono">/certificates/verify</span>) — без персональных данных, с датой, уровнем и рецензентами.
        Ответственный раскрытие и Bug Bounty: <Link to="/docs/security">раздел «Безопасность»</Link>.
      </div>
    </>
  );
}

export default function Docs() {
  return (
    <Layout>
      <Routes>
        <Route index element={<Navigate to="/docs/architecture" replace />} />
        <Route path="architecture" element={<Architecture />} />
        <Route path="api" element={<Api />} />
        <Route path="data" element={<DataModel />} />
        <Route path="security" element={<Security />} />
        <Route path="metrics" element={<Metrics />} />
        <Route path="roadmap" element={<Roadmap />} />
        <Route path="legal" element={<Legal />} />
        <Route path="*" element={<Navigate to="/docs/architecture" replace />} />
      </Routes>
    </Layout>
  );
}
