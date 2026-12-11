import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Page, Modal } from '../components/chrome';
import { useApp, Role } from '../store';

const roles: { id: Role; ic: string; name: string; desc: string; lvl: string }[] = [
  { id: 'student', ic: '🎓', name: 'Студент', desc: 'Обучение, лаборатории, CTF, портфолио. Входной тест определит стартовый уровень.', lvl: 'ур. 0–5' },
  { id: 'mentor', ic: '🧭', name: 'Ментор', desc: 'Очередь работ, рубрики, комментарии по строкам, аналитика группы, видеообзоры.', lvl: 'эксперт' },
  { id: 'author', ic: '✍️', name: 'Автор контента', desc: 'Редактор уроков, конструктор лабораторий, тест-раннер автопроверки, версии и публикация.', lvl: 'эксперт' },
  { id: 'admin', ic: '⚙️', name: 'Администратор', desc: 'Пользователи и роли, ресурсы лабораторий, модерация, финансы, аудит, фича-флаги.', lvl: 'staff' },
];

export default function Login() {
  const { s, d, toast } = useApp();
  const nav = useNavigate();
  const loc = useLocation() as { state?: { from?: string } };
  const [role, setRole] = useState<Role>('student');
  const [name, setName] = useState('Илья Соколов');
  const [minor, setMinor] = useState(false);
  const [code, setCode] = useState(false);
  const [guardian, setGuardian] = useState(false);
  const [showCode, setShowCode] = useState(false);

  const submit = () => {
    if (!code) { toast('Примите кодекс поведения, чтобы продолжить', 'err'); setShowCode(true); return; }
    if (minor && !guardian) { toast('Для несовершеннолетнего требуется согласие законного представителя', 'err'); return; }
    const handle = '@' + (name.trim().split(/\s+/)[0] || 'user').toLowerCase().replace(/[^a-zа-я0-9]/g, '') + (minor ? '_u18' : '');
    const level = role === 'student' ? 1 : 5;
    d({ t: 'login', user: { name: name.trim() || 'Студент', handle, role, level, minor } });
    d({ t: 'ethics', code: true, guardian: minor && guardian });
    toast(`Добро пожаловать, ${name.trim() || 'студент'}!`);
    nav(loc.state?.from ?? '/app');
  };

  if (s.user) {
    return (
      <Page>
        <div className="empty">
          <div className="ic">✅</div>
          <h3>Вы уже вошли как {s.user.handle} ({s.user.role})</h3>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn primary" onClick={() => nav('/app')}>В кабинет</button>
            <button className="btn" onClick={() => { d({ t: 'logout' }); toast('Вы вышли'); }}>Выйти</button>
          </div>
        </div>
      </Page>
    );
  }

  return (
    <Page>
      <div style={{ maxWidth: 880, margin: '0 auto' }}>
        <div className="center mb">
          <div className="eyebrow">🔐 вход в SecDev Academy</div>
          <h1>Выберите роль — консоль отличается</h1>
          <p className="muted">Демонстрационный стенд: пароль не нужен, роль можно переключить позже через повторный вход.</p>
        </div>

        <div className="grid g4 role-cards mb">
          {roles.map(r => (
            <div key={r.id} className={`card hover ${role === r.id ? 'sel' : ''}`} onClick={() => setRole(r.id)}>
              <div style={{ fontSize: 26 }}>{r.ic}</div>
              <h3 style={{ fontSize: 16, margin: '8px 0 4px' }}>{r.name}</h3>
              <div className="sub">{r.desc}</div>
              <span className="badge c" style={{ marginTop: 10 }}>{r.lvl}</span>
            </div>
          ))}
        </div>

        <div className="card" style={{ maxWidth: 560, margin: '0 auto' }}>
          <label className="lb">Имя (для профиля и сертификатов)</label>
          <input className="f" value={name} onChange={e => setName(e.target.value)} placeholder="Иван Петров" />

          {role === 'student' && (
            <>
              <label className="lb">Возраст</label>
              <select className="f" value={minor ? 'u18' : '18+'} onChange={e => setMinor(e.target.value === 'u18')}>
                <option value="18+">18 лет и старше</option>
                <option value="u18">Мне меньше 18</option>
              </select>
              <p className="faint">
                До 18 лет доступны уровни 0–2 и CTF в учебных песочницах. Атакующие лаборатории уровня 3+ требуют
                подтверждённого согласия законного представителя.
              </p>
              {minor && (
                <label className="check mt">
                  <input type="checkbox" checked={guardian} onChange={e => setGuardian(e.target.checked)} />
                  <span>Согласие законного представителя на участие в атакующих лабораториях (уровень 3+) получено и будет загружено по требованию</span>
                </label>
              )}
            </>
          )}

          <div className="divider" />
          <label className="check">
            <input type="checkbox" checked={code} onChange={e => { setCode(e.target.checked); if (e.target.checked) setGuardian(g => minor ? g : g); }} />
            <span>
              Принимаю <a href="#" onClick={e => { e.preventDefault(); setShowCode(true); }}>кодекс поведения</a>: атаки только на мишени платформы и разрешённые Bug Bounty-программы, запрет применения навыков против третьих лиц, ответственное раскрытие уязвимостей.
            </span>
          </label>

          <div className="row mt">
            <button className="btn primary" onClick={submit}>Продолжить</button>
            <button className="btn ghost" onClick={() => nav('/test')}>Сначала входной тест</button>
          </div>
        </div>
      </div>

      {showCode && (
        <Modal title="Кодекс поведения студента" onClose={() => setShowCode(false)}>
          <ul className="small" style={{ paddingLeft: 18 }}>
            <li>Атаки только на мишени платформы и разрешённые программы Bug Bounty с письменным правилом участия.</li>
            <li>Запрет использования полученных навыков против третьих лиц — нарушение ведёт к блокировке и отзыву сертификатов.</li>
            <li>Ответственное раскрытие найденных уязвимостей, включая уязвимости самой платформы.</li>
            <li>OSINT: только открытые данные, уважение приватности, запрет деанонимизации частных лиц; в заданиях — только вымышленные персоны платформы.</li>
            <li>Действия в атакующих лабораториях журналируются — студент уведомлён об этом здесь.</li>
          </ul>
          <div className="callout warn"><b>Границы, которые объясняет модуль «Право и этика»</b>УК РФ гл. 28 (ст. 272–274.1), 152-ФЗ, защита детей и авторское право. Модуль обязателен перед первым доступом к атакующим лабораториям.</div>
          <div className="row">
            <button className="btn primary" onClick={() => { setCode(true); setShowCode(false); toast('Кодекс принят'); }}>Принимаю</button>
            <button className="btn ghost" onClick={() => setShowCode(false)}>Закрыть</button>
          </div>
        </Modal>
      )}
    </Page>
  );
}
