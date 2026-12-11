import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Section } from '../components/chrome';
import { levels } from '../data/curriculum';
import { labTypes } from '../data/ops';
import { articles, directions, Direction } from '../data/theory';

const termLines: { html: string; delay: number }[] = [
  { html: '<span class="prompt">student@secdev</span>:<span class="path">~/lab</span>$ python app.py', delay: 500 },
  { html: '<span class="dim">INFO</span>  uvicorn running on http://0.0.0.0:8000', delay: 700 },
  { html: '<span class="prompt">student@secdev</span>:<span class="path">~/lab</span>$ <span class="cursor"></span>', delay: 400 },
  { html: '<span class="dim"># режим «строю»: пишу API заметок с авторизацией</span>', delay: 900 },
  { html: '<span class="ok">✓</span> 12 tests passed <span class="dim">(автопроверка платформы)</span>', delay: 800 },
  { html: '<span class="prompt">student@secdev</span>:<span class="path">~/lab</span>$ python exploit.py --target own', delay: 900 },
  { html: '<span class="dim"># режим «ломаю»: IDOR на /notes/1337', delay: 700 },
  { html: '<span class="err">!</span> уязвимость подтверждена: чужая заметка отдана', delay: 900 },
  { html: '<span class="prompt">student@secdev</span>:<span class="path">~/lab</span>$ git apply fix-idor.patch && pytest', delay: 900 },
  { html: '<span class="dim"># режим «защита»: чиню и добавляю детект в лог</span>', delay: 700 },
  { html: '<span class="ok">✓</span> уязвимость закрыта · <span class="ok">✓</span> детект работает', delay: 900 },
  { html: '<span class="ok">+80 XP</span> · мастерство «Аутентификация» → 84%', delay: 800 },
];

function TerminalDemo() {
  const [lines, setLines] = useState<typeof termLines>([]);
  useEffect(() => {
    let i = 0;
    let cancelled = false;
    const run = () => {
      if (cancelled || i >= termLines.length) return;
      const next = termLines.slice(0, i + 1);
      setLines(next);
      i++;
      setTimeout(run, termLines[i - 1].delay);
    };
    const t = setTimeout(run, 400);
    return () => { cancelled = true; clearTimeout(t); };
  }, []);
  return (
    <div className="term">
      <div className="term-bar">
        <span className="term-dot" style={{ background: '#f87171' }} />
        <span className="term-dot" style={{ background: '#fbbf24' }} />
        <span className="term-dot" style={{ background: '#2ee6a8' }} />
        <span style={{ marginLeft: 8 }}>code-sandbox · изолированный контейнер · сеть запрещена</span>
      </div>
      <div className="term-body">
        {lines.map((l, i) => <div key={i} dangerouslySetInnerHTML={{ __html: l.html }} />)}
        {lines.length < termLines.length && <span className="cursor" />}
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <>
      <div className="wrap">
        <section className="hero">
          <div className="hero-grid">
            <div>
              <div className="eyebrow">📡 от нуля до Senior · 18–24 месяца · всё в браузере</div>
              <h1>
                Backend и кибербезопасность — <span className="grad">одна дисциплина</span>
              </h1>
              <p className="lead">
                «SecDev Academy» учит строить, ломать и защищать один и тот же сквозной проект.
                Каждый модуль «пишем авторизацию» имеет пару «ломаем авторизацию» и «чиним и мониторим».
                Ничего не нужно устанавливать на свой компьютер до уровня 2.
              </p>
              <div className="row mt">
                <Link to="/login" className="btn primary lg">Начать бесплатно</Link>
                <Link to="/test" className="btn lg">Входной тест →</Link>
                <Link to="/curriculum" className="btn ghost lg">Программа</Link>
              </div>
              <div className="tag-row mt">
                <span className="pill">900 уроков</span>
                <span className="pill">600 заданий</span>
                <span className="pill">автопроверка ≥ 90%</span>
                <span className="pill">6 уровней с воротами</span>
              </div>
            </div>
            <TerminalDemo />
          </div>
        </section>

        <div className="stats">
          <div className="stat"><div className="v">50k</div><div className="k">зарегистрированных (цель)</div></div>
          <div className="stat"><div className="v">2 000</div><div className="k">одновременных песочниц</div></div>
          <div className="stat"><div className="v">≤ 30 c</div><div className="k">запуск лаборатории</div></div>
          <div className="stat"><div className="v">≥ 90%</div><div className="k">заданий без человека</div></div>
          <div className="stat"><div className="v">40%</div><div className="k">цель: доходят до ур. 1</div></div>
        </div>
      </div>

      <div className="wrap">
        <Section kicker="Концепция" title="Строй · Ломай · Защищай"
          sub="Один сквозной проект на всех уровнях. Атакующие навыки даются только на собственных мишенях платформы — изолированных от интернета и от внутренней сети.">
          <div className="triad">
            <div className="card">
              <div className="step">01 / BUILD</div>
              <div className="ic">🏗</div>
              <h3>Строим</h3>
              <p className="sub">Python, HTTP, SQL, Docker, API, очереди, Kubernetes. Каждое понятие сразу живёт в коде на стенде.</p>
            </div>
            <div className="card">
              <div className="step">02 / BREAK</div>
              <div className="ic">💥</div>
              <h3>Ломаем</h3>
              <p className="sub">Тот же модуль, но со стороны атаки: инъекции, IDOR, перебор, обход. Флаг уникален на каждого студента.</p>
            </div>
            <div className="card">
              <div className="step">03 / DEFEND</div>
              <div className="ic">🛡</div>
              <h3>Защищаем</h3>
              <p className="sub">Чиним уязвимость, пишем тест и детект, смотрим логи в SOC-симуляторе. Навык замыкается в практике.</p>
            </div>
          </div>
        </Section>

        <Section kicker="Модель обучения" title="6 уровней от нуля до Senior"
          sub="Каждый уровень заканчивается «воротами»: итоговый проект и практический экзамен в лаборатории. Без них следующий уровень закрыт. Мастерство темы — 80% и повторная проверка через 14 дней.">
          <div className="levels">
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
          <div className="banner mt">
            <b>Два трека параллельно:</b> «Backend» и «Security». Общие модули засчитываются в оба.
            Второй язык (Go или Java/Kotlin) — по выбору с уровня 3. Входной адаптивный тест (25–40 вопросов, IRT)
            пропускает уже известные темы, а результат можно оспорить контрольным заданием.
          </div>
        </Section>

        <Section kicker="Лаборатории" title="Всё в браузере: песочницы, мишени, полигоны"
          sub="Оркестратор поднимает среду из шаблона, выдаёт одноразовый токен, следит за таймером и после работы полностью уничтожает окружение.">
          <div className="grid g4">
            {labTypes.slice(0, 8).map(t => (
              <div className="card hover" key={t.id}>
                <div className="row between">
                  <span style={{ fontSize: 24 }}>{t.ic}</span>
                  <span className="badge c">ур. {t.levels}</span>
                </div>
                <h3 style={{ fontSize: 15.5, marginTop: 10 }}>{t.name}</h3>
                <p className="sub">{t.desc}</p>
                <div className="tag-row">
                  <span className="pill">квота {t.quota}</span>
                  <span className="pill">запуск {t.boot}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="diagram mt">
            <div className="panel-title">Жизненный цикл лаборатории</div>
            <div className="flow">
              <div className="node green"><b>Запрос</b><span className="t">студент жмёт «Запустить»</span></div>
              <div className="arr">→</div>
              <div className="node"><b>Оркестратор</b><span className="t">выбор узла с ресурсами</span></div>
              <div className="arr">→</div>
              <div className="node blue"><b>Развёртывание</b><span className="t">≤ 30 с контейнер / ≤ 90 с сеть</span></div>
              <div className="arr">→</div>
              <div className="node purple"><b>Доступ</b><span className="t">одноразовый токен сеанса</span></div>
              <div className="arr">→</div>
              <div className="node"><b>Таймер</b><span className="t">автоостановка</span></div>
              <div className="arr">→</div>
              <div className="node green"><b>Снимок → destroy</b><span className="t">результат в продукт, среда уничтожена</span></div>
            </div>
          </div>
        </Section>

        <Section kicker="Теория" title="Материалы по направлениям подготовки"
          sub="Blue Team, Red Team, OSINT, AppSec, надёжный backend и трек B «Go + DevSecOps» — теория с мини-тестами, та же система, что и в уроках.">
          <div className="grid g3">
            {(Object.keys(directions) as Direction[]).map(dir => {
              const meta = directions[dir];
              const list = articles.filter(a => a.dir === dir);
              const first = list[0];
              if (!first) return null;
              return (
                <Link to={`/theory/${first.slug}`} key={dir} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="card hover" style={{ height: '100%' }}>
                    <div className="row between">
                      <span style={{ fontSize: 24 }}>{meta.ic}</span>
                      <span className={`badge ${meta.color}`}>{list.length} мат.</span>
                    </div>
                    <h3 style={{ fontSize: 17, margin: '10px 0 4px' }}>{meta.label}</h3>
                    <p className="sub mb0">{meta.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="row mt">
            <Link to="/theory" className="btn">Все материалы теории →</Link>
            <Link to="/track-b" className="btn primary">Трек B: Go + DevSecOps →</Link>
          </div>
        </Section>

        <Section kicker="Программа" title="Модуль = уроки + задания + лаборатория + зеркало безопасности"
          sub="Около 900 уроков и 600 практик. У каждого backend-модуля есть атакующая и защитная пара — «зеркало безопасности».">
          <div className="grid g2">
            <div className="card">
              <div className="row between"><h3>Backend-трек</h3><span className="badge g">17 модулей</span></div>
              <p className="sub">От «что такое файл» до проектирования систем: Python, Git, HTTP, SQL, FastAPI, аутентификация, Docker, очереди, архитектура, CI/CD, нагрузка, Kubernetes, наблюдаемость, руководство.</p>
              <div className="tag-row">
                {['Python', 'Git', 'HTTP', 'SQL', 'FastAPI', 'JWT', 'Docker', 'Redis', 'Kafka', 'Terraform', 'K8s'].map(x => <span className="pill" key={x}>{x}</span>)}
              </div>
            </div>
            <div className="card">
              <div className="row between"><h3>Security + OSINT</h3><span className="badge p">16 модулей</span></div>
              <p className="sub">Blue Team, Red Team и OSINT идут параллельно и сходятся в сквозных учениях уровня 4: OWASP Top 10, SIEM и Sigma, MITRE ATT&CK, AppSec в CI, форензика, CTI, threat modeling.</p>
              <div className="tag-row">
                {['OWASP', 'Burp', 'Sigma', 'MITRE', 'SAST', 'OSINT', 'STIX', 'Wireshark', 'Volatility'].map(x => <span className="pill" key={x}>{x}</span>)}
              </div>
            </div>
          </div>
        </Section>

        <Section kicker="Геймификация и CTF" title="Прогресс, который не мешает учиться"
          sub="XP за выполнение, а не за время на сайте: потолок 500 XP в сутки, чтобы не поощрять переутомление. Серии дней с заморозкой, лиги по 30 человек, значки за мастерство, «босс-уровень» после модуля.">
          <div className="grid g3">
            <div className="card">
              <h3>🚩 CTF-арена</h3>
              <p className="sub">Jeopardy, Attack-Defense, King of the Hill, Blue Team Defense, OSINT-квесты. Динамическая стоимость очков, первая кровь, архив прошлых турниров как тренировочные лаборатории.</p>
            </div>
            <div className="card">
              <h3>🎓 Сертификаты</h3>
              <p className="sub">После экзамена 6–24 ч в лаборатории и рецензии двух менторов. Проверка подлинности по QR и публичной странице; отзыв при нарушении правил.</p>
            </div>
            <div className="card">
              <h3>🗂 Портфолио</h3>
              <p className="sub">Каждый проект автоматически собирается в карточку: описание, стек, отчёт об уязвимостях, результаты автопроверки. Видимость каждого элемента — под вашим контролем.</p>
            </div>
          </div>
        </Section>

        <Section kicker="Безопасность и этика" title="Платформа, которая учит взлому — приоритетная мишень"
          sub="Безопасность — требование первого класса и одновременно учебный пример. Атакующие лаборатории открываются только после обязательного модуля «Право и этика».">
          <div className="grid g2">
            <div className="banner danger">
              <b>⛔ Чего на платформе нет:</b>
              <ul style={{ margin: '8px 0 0 18px', padding: 0 }}>
                <li>обучения реальным атакам на чужие системы;</li>
                <li>продажи эксплойтов и хранения настоящих утечек;</li>
                <li>поиска сведений о реальных частных лицах в OSINT-заданиях;</li>
                <li>видеоконференций (внешние сервисы).</li>
              </ul>
            </div>
            <div className="banner ok">
              <b>✅ Как это работает:</b>
              <ul style={{ margin: '8px 0 0 18px', padding: 0 }}>
                <li>отдельный кластер и VLAN лабораторий, egress запрещён по умолчанию;</li>
                <li>microVM (Firecracker), seccomp, AppArmor, запрет privileged;</li>
                <li>журналирование действий в атакующих лабораториях;</li>
                <li>Bug Bounty с ответом ≤ 72 ч и ответственное раскрытие.</li>
              </ul>
            </div>
          </div>
        </Section>

        <Section kicker="Старт" title="Начните с адаптивного входного теста"
          sub="25–40 вопросов IRT-модели определяют стартовый уровень и пропускают уже известные темы. Результат можно оспорить контрольным заданием.">
          <div className="row">
            <Link to="/login" className="btn primary lg">Создать аккаунт</Link>
            <Link to="/test" className="btn lg">Пройти входной тест</Link>
            <Link to="/docs/roadmap" className="btn ghost lg">Дорожная карта проекта</Link>
          </div>
        </Section>
      </div>
    </>
  );
}
