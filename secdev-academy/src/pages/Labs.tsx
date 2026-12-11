import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Page, Modal } from '../components/chrome';
import { useApp } from '../store';
import { labTypes } from '../data/ops';
import { flagFor } from '../data/ctf';

const attacking = ['target', 'range', 'forensics', 'ctf'];

export default function Labs() {
  const { s, d, toast } = useApp();
  const nav = useNavigate();
  const [gate, setGate] = useState<string | null>(null);

  const launch = (typeId: string, minLevel: number) => {
    const t = labTypes.find(x => x.id === typeId)!;
    const isAttacking = attacking.includes(typeId) || minLevel >= 3;
    if (isAttacking && !s.ethics.code) { setGate(typeId); return; }
    if (isAttacking && s.user?.minor && !s.ethics.guardian) { setGate(typeId); return; }
    if (s.user && s.user.level < minLevel && s.user.role === 'student' && minLevel >= 3) {
      toast(`Лаборатория доступна с уровня ${minLevel}. Пройдите ворота уровня ${s.user.level}.`, 'warn');
      return;
    }
    if (s.labs.length >= 3) { toast('Квота: одновременно не более 3 сред. Остановите одну.', 'warn'); return; }
    nav(`/app/labs/${typeId}`);
  };

  return (
    <Page>
      <div className="row between mb">
        <div>
          <div className="kicker mono" style={{ color: 'var(--accent)', fontSize: 12.5 }}>ЛАБОРАТОРИИ</div>
          <h1>100% практики в браузере</h1>
          <p className="muted" style={{ maxWidth: 700 }}>
            Оркестратор поднимает среду ≤ 30 с (контейнер) или ≤ 90 с (виртуальная сеть), выдаёт одноразовый токен,
            следит за таймером и после работы делает снимок и полностью уничтожает окружение. Сети из лабораторий
            нет наружу: egress запрещён по умолчанию.
          </p>
        </div>
        <div className="card" style={{ minWidth: 250 }}>
          <div className="panel-title">Целевые ёмкости</div>
          <div className="small">2 000 песочниц · 300 мишеней · 60 полигонов</div>
          <div className="faint">при превышении — очередь с понятным временем ожидания</div>
          <div className="tag-row mt">
            <span className="badge g">активно у вас: {s.labs.length}/3</span>
          </div>
        </div>
      </div>

      {s.labs.length > 0 && (
        <div className="card mb">
          <div className="panel-title">Активные среды</div>
          <div className="stack" style={{ gap: 10 }}>
            {s.labs.map(l => {
              const t = labTypes.find(x => x.id === l.type)!;
              return (
                <div className="row between" key={l.id}>
                  <div className="row">
                    <span>{t.ic}</span>
                    <div>
                      <b className="small">{t.name}</b>
                      <div className="faint mono">{l.id}</div>
                    </div>
                  </div>
                  <div className="row">
                    <span className="badge g">● running</span>
                    <Link className="btn sm primary" to={`/app/labs/${l.type}`}>Терминал</Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid g4">
        {labTypes.map(t => {
          const minLevel = parseInt(t.levels) || 0;
          const isAttacking = attacking.includes(t.id);
          return (
            <div className="card hover lab-card" key={t.id}>
              <div className="row between">
                <span className="ic">{t.ic}</span>
                <span className={`badge ${minLevel >= 3 ? 'd' : minLevel >= 2 ? 'w' : 'g'}`}>ур. {t.levels}</span>
              </div>
              <h3 style={{ fontSize: 16, margin: '4px 0 0' }}>{t.name}</h3>
              <p className="sub" style={{ flex: 1 }}>{t.desc}</p>
              <div className="tag-row">
                <span className="pill">квота {t.quota}</span>
                <span className="pill">{t.boot}</span>
                {isAttacking && <span className="pill" style={{ color: 'var(--danger)' }}>атакующая</span>}
              </div>
              <button className="btn primary sm" onClick={() => launch(t.id, minLevel)}>
                ▶ Запустить
              </button>
            </div>
          );
        })}
      </div>

      <div className="banner mt">
        <b>Автопроверка тремя способами:</b> (1) тесты автора, линтеры и SAST для программирования;
        (2) уникальный флаг на студента и проверка состояния «закрыта ли уязвимость и не сломана ли функциональность»;
        (3) чек-лист для отчётов + рубрика ментора; ИИ-помощник даёт предварительную обратную связь, итог — за человеком.
      </div>

      {gate && (
        <Modal title="Обязательный модуль «Право и этика»" onClose={() => setGate(null)}>
          <p className="small">
            Атакующие лаборатории открываются только после принятия кодекса поведения. Атаки — исключительно
            на мишени платформы и разрешённые программы Bug Bounty.
          </p>
          {s.user?.minor && !s.ethics.guardian ? (
            <>
              <div className="callout warn"><b>Возрастное ограничение</b>Вам меньше 18: уровни 0–2 и CTF в учебных песочницах доступны, а атакующие лаборатории 3+ — только с подтверждённым согласием законного представителя.</div>
              <label className="check">
                <input type="checkbox" onChange={e => {
                  if (e.target.checked) { d({ t: 'ethics', guardian: true }); toast('Согласие представителя принято'); setGate(null); }
                }} />
                <span>Согласие законного представителя загружено и подтверждено</span>
              </label>
            </>
          ) : (
            <ul className="small" style={{ paddingLeft: 18 }}>
              <li>Атаки только на мишени платформы и разрешённые Bug Bounty-программы.</li>
              <li>Запрет применения навыков против третьих лиц.</li>
              <li>Ответственное раскрытие найденных уязвимостей.</li>
              <li>Действия в атакующих лабораториях журналируются (хранение — 12 мес).</li>
            </ul>
          )}
          {!s.user?.minor && (
            <div className="row">
              <button className="btn primary" onClick={() => { d({ t: 'ethics', code: true }); toast('Кодекс принят — лаборатории открыты'); const g = gate; setGate(null); nav(`/app/labs/${g}`); }}>
                Принимаю кодекс — запустить
              </button>
              <button className="btn ghost" onClick={() => setGate(null)}>Отказаться</button>
            </div>
          )}
        </Modal>
      )}
    </Page>
  );
}
