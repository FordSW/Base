import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Page } from '../components/chrome';
import { useApp } from '../store';
import { labTypes } from '../data/ops';
import { flagFor } from '../data/ctf';

type Phase = 'queued' | 'provisioning' | 'running' | 'snapshot' | 'destroyed';

const LIFECYCLE: { k: Phase; label: string }[] = [
  { k: 'queued', label: 'запрос' },
  { k: 'provisioning', label: 'оркестратор' },
  { k: 'running', label: 'доступ' },
  { k: 'snapshot', label: 'снимок' },
  { k: 'destroyed', label: 'destroy' },
];

const boot: Record<Phase, number> = { queued: 900, provisioning: 2600, running: 0, snapshot: 1400, destroyed: 0 };
const RUNNING_SECONDS = 600; // демо: 10 минут

export default function LabDetail() {
  const { labId = '' } = useParams();
  const { s, d, addXp, toast } = useApp();
  const type = labTypes.find(t => t.id === labId);
  const [phase, setPhase] = useState<Phase>('queued');
  const [left, setLeft] = useState(RUNNING_SECONDS);
  const [log, setLog] = useState<{ c: string; t: string }[]>([]);
  const [cmd, setCmd] = useState('');
  const [awarded, setAwarded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const active = s.labs.find(l => l.type === labId);
  const flag = useMemo(() => flagFor(s.user?.handle ?? 'guest', labId), [s.user, labId]);
  const isAttacking = ['target', 'range', 'forensics', 'ctf'].includes(labId);

  const push = (t: string, c = '') => setLog(l => [...l, { t, c }]);

  useEffect(() => {
    if (!type) return;
    if (active && phase === 'queued') { setPhase('running'); return; }
    if (phase === 'queued') {
      push('$ secdev-lab start ' + type.id, 'm');
      push('→ запрос принят, очередь позиция 1', '');
      const t = setTimeout(() => setPhase('provisioning'), boot.queued);
      return () => clearTimeout(t);
    }
    if (phase === 'provisioning') {
      push('→ оркестратор выбрал узел worker-07 (0.5 vCPU / 256 МБ свободно)', '');
      push('→ развёртывание из шаблона: ' + type.name, '');
      const t = setTimeout(() => {
        const id = 'lab_' + Math.random().toString(16).slice(2, 8);
        d({ t: 'lab.start', id, type: type.id });
        setPhase('running');
        push('✓ среда готова за ' + type.boot + ' · одноразовый токен выдан', '');
        push('✓ сеть: только до вашей мишени · egress запрещён', '');
        push('✓ таймер: 10:00 · автоостановка и снимок по истечении', '');
        push('Введите help, чтобы увидеть команды.', 'm');
      }, boot.provisioning);
      return () => clearTimeout(t);
    }
    if (phase === 'snapshot') {
      const t = setTimeout(() => { setPhase('destroyed'); push('✓ снимок состояния сохранён', ''); push('✓ среда полностью уничтожена', ''); }, boot.snapshot);
      return () => clearTimeout(t);
    }
  }, [phase, type?.id]);

  useEffect(() => {
    if (phase !== 'running') return;
    const t = setInterval(() => setLeft(v => {
      if (v <= 1) { clearInterval(t); stopLab(true); return 0; }
      return v - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [log]);

  const stopLab = (auto = false) => {
    if (auto) push('⚠ таймер истёк — автоостановка', 'e');
    setPhase('snapshot');
  };

  const award = () => {
    if (awarded) return;
    setAwarded(true);
    if (active) d({ t: 'lab.stop', id: active.id });
    addXp(50, 'лаборатория завершена, снимок сохранён');
  };

  const exec = (raw: string) => {
    const c = raw.trim();
    if (!c) return;
    push(`$ ${c}`, 'p');
    const [head] = c.split(/\s+/);
    const deny = () => push('egress запрещён: исходящее соединение заблокировано и зафиксировано в журнале', 'e');

    if (head === 'help' || head === '?') {
      push('Команды стенда: ' + (type?.id === 'soc'
        ? 'logs, alerts, classify <id>, whoami, clear, flag'
        : type?.id === 'osint'
          ? 'sources, whois <домен>, wayback <домен>, graph, clear, flag'
          : type?.id === 'forensics'
            ? 'ls, strings <файл>, pcap <файл>, clear, flag'
            : 'ls, cat <файл>, curl <url>, id, whoami, clear, flag'), 'm');
      return;
    }
    if (head === 'clear') { setLog([]); return; }
    if (head === 'whoami') { push('student · сессия одноразовая · токен lab-session'); return; }
    if (head === 'id') { push('uid=1000(student) gid=1000(student) groups=1000(student)'); return; }
    if (head === 'flag') { push(flag); push('⚑ флаг уникален для вашего экземпляра — отправьте его в CTF или на проверку задания', 'm'); return; }

    if (type?.id === 'soc') {
      if (head === 'logs') {
        push('09:41:02 auth: failed login user=admin src=203.0.113.77 x5');
        push('09:41:04 auth: failed login user=admin src=203.0.113.77 x6');
        push('09:41:09 dns: query vetter-updates.example → 198.51.100.24 (новый домен!)');
        push('09:41:11 ssh: accepted password for backup from 203.0.113.77');
        push('09:41:15 crontab: new entry /tmp/.x — подозрительно', 'e');
        return;
      }
      if (head === 'alerts') { push('ALERT-1042: вероятная brute-force + редкий DNS + новый crontab (severity: high)'); return; }
      if (head === 'classify') { push('✓ инцидент классифицирован: Initial Access / Brute Force → Credential Access (MITRE T1110)'); push('✓ C2-домен: vetter-updates.example — добавлен в блоклист', ''); return; }
      push(`неизвестная команда: ${head}. Попробуйте help`, 'e'); return;
    }

    if (type?.id === 'osint') {
      if (head === 'sources') { push('1. site:vetter-industry.example (учебный)  2. wayback  3. whois  4. соцсети-заглушки  5. «утечки» платформы'); return; }
      if (head === 'whois') { push('Org: АО «Ветер» (ВЫМЫШЛЕННАЯ организация платформы)'); push('created: 2019-04-01 · registrant: not disclosed · abuse@vetter-industry.example'); return; }
      if (head === 'wayback') { push('2021: /admin — пароль в комментарии HTML; 2023: /backup.csv — 340 строк (учебные данные)'); return; }
      if (head === 'graph') { push('граф: АО «Ветер» → домен vetter-industry.example → поддомен vpn → запись mail → персонa «И. Работников» (фейк)'); return; }
      push(`неизвестная команда: ${head}. Попробуйте help`, 'e'); return;
    }

    if (type?.id === 'forensics') {
      if (head === 'ls') { push('evidence/  memory.dmp  disk.E01  capture.pcap  README.txt'); return; }
      if (head === 'strings') { push('...interesting: "C:\\Users\\victim\\Desktop\\flag.txt" → SD{...} найдено в словаре strings'); push('используйте: strings disk.E01 | grep SD{', 'm'); return; }
      if (head === 'pcap') { push('HTTP/1.1 200 OK · POST /upload · filename=invoice.doc → внутри: base64 → флаг'); return; }
      push(`неизвестная команда: ${head}. Попробуйте help`, 'e'); return;
    }

    // универсальный / target / range / sandbox
    if (head === 'ls') { push('app.py  requirements.txt  Dockerfile  notes.db  flag.txt'); return; }
    if (head === 'cat') {
      if (c.includes('flag')) { push(flag); return; }
      push('файл не найден или недоступен (права)'); return;
    }
    if (head === 'curl') {
      if (c.includes('1337') || c.includes('notes')) {
        push('HTTP/1.1 200 OK');
        push('{"id": 1337, "owner": "other_user", "title": "черновик отчёта", "body": "пароль от VPN: ********"}', 'e');
        push('← IDOR: отдана чужая заметка. Закройте проверкой владельца в задании модуля «Аутентификация».', 'm');
        return;
      }
      if (c.includes('http')) { deny(); return; }
      push('HTTP/1.1 404 Not Found'); return;
    }
    if (head === 'nmap' || head === 'ping' || head === 'wget') { deny(); return;
    }
    push(`команда не найдена: ${head}. help — список команд`, 'e');
  };

  if (!type) {
    return <Page><div className="empty"><div className="ic">🧪</div><h3>Лаборатория не найдена</h3><Link to="/app/labs">К каталогу</Link></div></Page>;
  }

  if (isAttacking && !s.ethics.code) {
    return (
      <Page>
        <div className="empty">
          <div className="ic">🔒</div>
          <h3>Нужен модуль «Право и этика»</h3>
          <p className="muted">Атакующие лаборатории открываются только после принятия кодекса поведения.</p>
          <Link className="btn primary" to="/app/labs">Принять кодекс в каталоге лабораторий</Link>
        </div>
      </Page>
    );
  }

  const mmss = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
  const phaseIdx = LIFECYCLE.findIndex(x => x.k === phase);

  return (
    <Page>
      <div className="faint mb"><Link to="/app/labs">Лаборатории</Link> / {type.name}</div>

      <div className="row between mb">
        <div>
          <div className="row" style={{ gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 22 }}>{type.ic}</span>
            <h1 style={{ margin: 0 }}>{type.name}</h1>
            <span className={`badge ${parseInt(type.levels) >= 3 ? 'd' : 'g'}`}>ур. {type.levels}</span>
            {active && <span className="badge g">● {active.id}</span>}
          </div>
          <div className="lifecycle">
            {LIFECYCLE.map((x, i) => (
              <React.Fragment key={x.k}>
                {i > 0 && <span className="arrow">→</span>}
                <span className={`ls ${i <= phaseIdx ? 'on' : ''}`}>{x.label}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
        <div className="row">
          {phase === 'running' && <>
            <span className="timer" title="автоостановка по истечении">{mmss}</span>
            <button className="btn danger sm" onClick={() => stopLab()}>■ Остановить (снимок)</button>
          </>}
          {phase === 'queued' && <span className="chip w">в очереди…</span>}
          {phase === 'provisioning' && <span className="chip c">развёртывание ≤ {type.boot}…</span>}
          {(phase === 'snapshot') && <span className="chip w">сохраняем снимок…</span>}
        </div>
      </div>

      {(phase === 'queued' || phase === 'provisioning') && (
        <div className="card mb">
          <div className="panel-title">Ход развёртывания</div>
          <div className="stack" style={{ gap: 8 }}>
            <div className="skeleton" style={{ width: '70%' }} />
            <div className="skeleton" style={{ width: '52%' }} />
            <div className="skeleton" style={{ width: '63%' }} />
          </div>
          <p className="faint mt mb0">Оркестратор выбирает узел с ресурсами и поднимает среду из шаблона: контейнер ≤ 30 с, виртуальная сеть ≤ 90 с.</p>
        </div>
      )}

      {(phase === 'running' || phase === 'snapshot') && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 300px', gap: 18, alignItems: 'start' }}>
          <div className="xterm">
            <div className="term-bar">
              <span className="term-dot" style={{ background: '#f87171' }} />
              <span className="term-dot" style={{ background: '#fbbf24' }} />
              <span className="term-dot" style={{ background: '#2ee6a8' }} />
              <span style={{ marginLeft: 8 }}>browser terminal · {active?.id ?? 'session'} · одноразовый токен</span>
            </div>
            <div className="xterm-log" ref={logRef} onClick={() => inputRef.current?.focus()}>
              {log.map((l, i) => (
                <div key={i} className={l.c || ''}>{l.t}</div>
              ))}
              {phase === 'running' && (
                <div className="xterm-in">
                  <span>$</span>
                  <input ref={inputRef} value={cmd} autoFocus
                    onChange={e => setCmd(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { exec(cmd); setCmd(''); } }}
                    placeholder="help" spellCheck={false} />
                </div>
              )}
            </div>
          </div>

          <div className="stack">
            <div className="card" style={{ padding: 16 }}>
              <div className="panel-title">Задача стенда</div>
              <p className="small mb0">
                {type.id === 'soc' && 'Найдите инцидент в потоке логов, классифицируйте его по MITRE и напишите отчёт.'}
                {type.id === 'osint' && 'Соберите из публичных учебных источников карту рисков вымышленной компании. Реальные персоны запрещены.'}
                {type.id === 'forensics' && 'Проанализируйте образы и дамп: найдите флаг и вектор заражения.'}
                {type.id === 'target' && 'Найдите уязвимость в своём стенде (IDOR), закройте кодом и получите флаг.'}
                {type.id === 'sandbox' && 'Выполните задание урока: автопроверка прогонит тесты и детекторы.'}
                {type.id === 'dev' && 'Облачная IDE: Docker, терминал, своя БД. Диск сохраняется 4 часа.'}
                {type.id === 'range' && 'Пройдите цепочку из машин полигона и получите флаг на целевой.'}
                {type.id === 'ctf' && 'Изолированная мишень вашей команды. Флаги уникальны на команду.'}
              </p>
            </div>
            <div className="card" style={{ padding: 16 }}>
              <div className="panel-title">Изоляция</div>
              <ul className="small muted" style={{ margin: 0, paddingLeft: 16 }}>
                <li>microVM / контейнер, seccomp, AppArmor</li>
                <li>нет маршрута в production-сеть</li>
                <li>egress запрещён, попытки — в аудит</li>
                <li>флаг уникален на экземпляр</li>
              </ul>
            </div>
            <div className="card" style={{ padding: 16 }}>
              <div className="panel-title">Полезные команды</div>
              <div className="mono small faint" style={{ lineHeight: 2 }}>
                help · ls · cat flag.txt<br />curl localhost:8000/notes/1337<br />whoami · id · clear
              </div>
            </div>
          </div>
        </div>
      )}

      {phase === 'destroyed' && (
        <div className="card center" style={{ padding: 34 }}>
          <div style={{ fontSize: 40 }}>✅</div>
          <h3>Среда уничтожена</h3>
          <p className="muted">Снимок состояния сохранён в вашем журнале попыток: флаги, результаты и лог. Полное уничтожение окружения подтверждено оркестратором.</p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn primary" onClick={award} disabled={awarded}>
              {awarded ? 'Награда получена' : 'Забрать 50 XP за работу'}
            </button>
            <Link className="btn" to="/app/labs">Ещё лаборатория</Link>
            <Link className="btn ghost" to="/app">В кабинет</Link>
          </div>
        </div>
      )}
    </Page>
  );
}
