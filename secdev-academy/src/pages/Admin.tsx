import React, { useMemo, useState } from 'react';
import { Page } from '../components/chrome';
import { useApp } from '../store';
import { adminUsers, featureFlags, auditSeed } from '../data/ops';

function chainHash(entries: { ts: string; actor: string; action: string; obj: string; ip: string }[]) {
  let prev = '0'.repeat(16);
  return entries.map(e => {
    let h = 2166136261;
    const src = prev + e.ts + e.actor + e.action + e.obj + e.ip;
    for (let i = 0; i < src.length; i++) { h ^= src.charCodeAt(i); h = Math.imul(h, 16777619); }
    prev = (h >>> 0).toString(16).padStart(8, '0') + (Math.imul(h, 2246822519) >>> 0).toString(16).padStart(8, '0');
    return { ...e, hash: prev };
  });
}

export default function Admin() {
  const { s, d, toast } = useApp();
  const [users, setUsers] = useState(adminUsers);
  const [flags, setFlags] = useState(featureFlags);
  const audit = useMemo(() => chainHash(auditSeed), []);

  const toggleUser = (handle: string) => {
    setUsers(us => us.map(u => u.handle === handle
      ? { ...u, status: u.status === 'заблокирован' ? 'активен' : 'заблокирован' } : u));
    toast(`Статус ${handle} обновлён · запись в audit_log`);
  };

  const toggleFlag = (i: number) => {
    setFlags(fs => fs.map((f, j) => j === i ? { ...f, on: !f.on } : f));
    d({ t: 'flag', key: flags[i].key, on: !flags[i].on });
    toast(`Фича-флаг ${flags[i].key} → ${flags[i].on ? 'off' : 'on'}`);
  };

  const pools = [
    { name: 'Code Sandbox', used: 812, total: 2000 },
    { name: 'Vulnerable Target', used: 143, total: 300 },
    { name: 'Network Range', used: 18, total: 60 },
    { name: 'SOC Simulator', used: 41, total: 200 },
  ];

  return (
    <Page>
      <div className="mb">
        <div className="kicker mono" style={{ color: 'var(--accent)', fontSize: 12.5 }}>КОНСОЛЬ АДМИНИСТРАТОРА</div>
        <h1>Пользователи, ресурсы, аудит</h1>
      </div>

      <div className="grid g4 mb">
        <div className="stat"><div className="v">48 912</div><div className="k">зарегистрировано</div></div>
        <div className="stat"><div className="v">4 731</div><div className="k">онлайн сейчас</div></div>
        <div className="stat"><div className="v">1 014</div><div className="k">активных лабораторий</div></div>
        <div className="stat"><div className="v">99.94%</div><div className="k">доступность (SLO 99.9%)</div></div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 340px', gap: 18, alignItems: 'start' }}>
        <div className="stack">
          <div className="card">
            <div className="panel-title">Пользователи и роли</div>
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th>Имя</th><th>Роль</th><th>Ур.</th><th>Статус</th><th></th></tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.handle}>
                      <td><b>{u.name}</b><div className="sub mono">{u.handle} · с {u.joined}</div></td>
                      <td><span className={`badge ${u.role === 'Ментор' ? 'c' : u.role === 'Автор' ? 'p' : 'g'}`}>{u.role}</span></td>
                      <td className="mono">{u.level}</td>
                      <td>
                        <span className={`badge ${u.status === 'активен' ? 'g' : u.status === 'заморожен' ? 'w' : 'd'}`}>{u.status}</span>
                      </td>
                      <td>
                        <button className="btn sm ghost" onClick={() => toggleUser(u.handle)}>
                          {u.status === 'заблокирован' ? 'Разбанить' : 'Заблокировать'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="panel-title">Неизменяемый audit_log (хэш-цепочка)</div>
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th style={{ width: 150 }}>Время</th><th>Актор</th><th>Действие</th><th>Объект</th><th style={{ width: 170 }}>prev-linked hash</th></tr></thead>
                <tbody>
                  {audit.map((e, i) => (
                    <tr key={i}>
                      <td className="mono small">{e.ts}</td>
                      <td className="mono small">{e.actor}</td>
                      <td className="mono small">{e.action}</td>
                      <td className="small">{e.obj}<div className="faint mono">{e.ip}</div></td>
                      <td className="mono small" style={{ color: 'var(--accent)' }}>{e.hash.slice(0, 16)}…</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="faint mt mb0">Каждая запись подписана хэшем предыдущей: удаление или подделка ломают цепочку и обнаруживаются ежедневной проверкой.</p>
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <div className="panel-title">Фича-флаги</div>
            <div className="stack" style={{ gap: 10 }}>
              {flags.map((f, i) => (
                <label key={f.key} className="row between check" style={{ cursor: 'pointer' }}>
                  <span>
                    <span className="mono small">{f.key}</span>
                    <div className="faint">{f.desc}</div>
                  </span>
                  <input type="checkbox" checked={f.on} onChange={() => toggleFlag(i)} style={{ width: 18, height: 18 }} />
                </label>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="panel-title">Пулы лабораторий</div>
            <div className="stack" style={{ gap: 12 }}>
              {pools.map(p => {
                const v = Math.round((p.used / p.total) * 100);
                return (
                  <div key={p.name}>
                    <div className="row between small">
                      <span>{p.name}</span>
                      <span className="mono faint">{p.used}/{p.total}</span>
                    </div>
                    <div className={`progress ${v > 85 ? 'w' : ''}`}><i style={{ width: `${v}%` }} /></div>
                  </div>
                );
              })}
            </div>
            <p className="faint mt mb0">Превышение ёмкости → очередь с понятным временем ожидания; автоостановка и пулы прогретых сред держат стоимость.</p>
          </div>

          <div className="card">
            <div className="panel-title">Модерация и финансы</div>
            <div className="stack" style={{ gap: 8 }}>
              <button className="btn sm" onClick={() => toast('Очередь жалоб: 3 новых')}>Очередь жалоб (3)</button>
              <button className="btn sm" onClick={() => toast('Отчёты: MRR 4.2M ₽ · возвраты 1.1%')}>Финансы (демо)</button>
              <button className="btn sm" onClick={() => toast('Экспорт: обезличенные идентификаторы, 1 запрос')}>Аналитика (de-identified)</button>
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}
