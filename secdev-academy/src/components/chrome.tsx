import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../store';

export function Header() {
  const { s, d, toast } = useApp();
  const nav = useNavigate();
  const role = s.user?.role ?? 'guest';
  return (
    <header className="hdr">
      <div className="wrap">
        <Link to="/" className="logo">
          <span className="logo-mark">S</span>
          SecDev&nbsp;Academy
        </Link>
        <nav className="nav">
          <NavLink to="/curriculum" className={({ isActive }) => isActive ? 'active' : ''}>Программа</NavLink>
          <NavLink to="/theory" className={({ isActive }) => isActive ? 'active' : ''}>Теория</NavLink>
          <NavLink to="/track-b" className={({ isActive }) => isActive ? 'active' : ''}>Трек B</NavLink>
          <NavLink to="/docs/architecture" className={({ isActive }) => isActive ? 'active' : ''}>Документация</NavLink>
          {s.user && <NavLink to="/app" end className={({ isActive }) => isActive ? 'active' : ''}>Кабинет</NavLink>}
          {s.user && <NavLink to="/app/labs" className={({ isActive }) => isActive ? 'active' : ''}>Лаборатории</NavLink>}
          {s.user && <NavLink to="/app/ctf" className={({ isActive }) => isActive ? 'active' : ''}>CTF</NavLink>}
          {s.user && (role === 'mentor' || role === 'admin') && <NavLink to="/app/mentor">Ментор</NavLink>}
          {s.user && (role === 'author' || role === 'admin') && <NavLink to="/app/author">Автор</NavLink>}
          {s.user && role === 'admin' && <NavLink to="/app/admin">Админ</NavLink>}
        </nav>
        <div className="spacer" />
        <span className="chip c mono" title="Очки опыта">{s.xp} XP</span>
        <span className="chip g" title="Серия дней">🔥 {s.streak}</span>
        <button
          className="icon-btn"
          title={s.theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          onClick={() => d({ t: 'theme' })}
        >{s.theme === 'dark' ? '☀️' : '🌙'}</button>
        {s.user ? (
          <div className="row" style={{ gap: 8 }}>
            <Link to="/app/portfolio" className="row" style={{ gap: 9, color: 'var(--text)' }} title="Портфолио">
              <span className="avatar" style={{ width: 34, height: 34, fontSize: 13, borderRadius: 10 }}>
                {s.user.name.slice(0, 1)}
              </span>
              <span className="small" style={{ fontWeight: 600 }}>{s.user.handle}</span>
            </Link>
            <button className="btn sm ghost" onClick={() => { d({ t: 'logout' }); toast('Вы вышли'); nav('/'); }}>Выйти</button>
          </div>
        ) : (
          <Link to="/login" className="btn primary sm">Войти</Link>
        )}
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap cols">
        <div>
          <div className="logo" style={{ marginBottom: 10 }}>
            <span className="logo-mark">S</span> SecDev Academy
          </div>
          <p className="small muted" style={{ maxWidth: 340 }}>
            Backend и кибербезопасность как одна дисциплина: строй, ломай и защищай один и тот же сквозной проект.
            Атакующие навыки — только на собственных учебных мишенях платформы.
          </p>
          <div className="tag-row">
            <span className="pill">RU / EN</span>
            <span className="pill">WCAG 2.2 AA</span>
            <span className="pill">100% в браузере</span>
          </div>
        </div>
        <div>
          <h4>Обучение</h4>
          <Link to="/curriculum">Программа</Link>
          <Link to="/theory">Теория</Link>
          <Link to="/track-b">Трек B · Go + DevSecOps</Link>
          <Link to="/test">Входной тест</Link>
          <Link to="/app/labs">Лаборатории</Link>
          <Link to="/app/ctf">CTF-арена</Link>
        </div>
        <div>
          <h4>Платформа</h4>
          <Link to="/docs/architecture">Архитектура</Link>
          <Link to="/docs/api">API</Link>
          <Link to="/docs/security">Безопасность</Link>
          <Link to="/docs/roadmap">Дорожная карта</Link>
        </div>
        <div>
          <h4>Правовое</h4>
          <Link to="/docs/legal">Право и этика</Link>
          <Link to="/docs/legal">Кодекс поведения</Link>
          <Link to="/docs/legal">152-ФЗ и данные</Link>
          <Link to="/docs/legal">Bug Bounty</Link>
        </div>
      </div>
    </footer>
  );
}

export function Toasts() {
  const { toasts } = useApp();
  if (!toasts.length) return null;
  return (
    <div className="toasts">
      {toasts.map(t => <div key={t.id} className={`toast ${t.kind === 'ok' ? '' : t.kind}`}>{t.text}</div>)}
    </div>
  );
}

export function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose?: () => void }) {
  return (
    <div className="modal-bg" onClick={e => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className="modal">
        <div className="row between mb">
          <h3 style={{ margin: 0 }}>{title}</h3>
          {onClose && <button className="icon-btn" onClick={onClose}>✕</button>}
        </div>
        {children}
      </div>
    </div>
  );
}

export function Progress({ v, w }: { v: number; w?: boolean }) {
  return <div className={`progress ${w ? 'w' : ''}`}><i style={{ width: `${Math.min(100, Math.max(0, v))}%` }} /></div>;
}

export function Ring({ v, size = 74 }: { v: number; size?: number }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle className="bgc" cx={size / 2} cy={size / 2} r={r} />
      <circle className="fgc" cx={size / 2} cy={size / 2} r={r}
        strokeDasharray={`${(v / 100) * c} ${c}`} />
    </svg>
  );
}

export function Page({ children }: { children: React.ReactNode }) {
  return <div className="wrap page">{children}</div>;
}

export function Section({ kicker, title, sub, children }: { kicker?: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <section className="section">
      <div className="section-head">
        {kicker && <div className="kicker">{kicker}</div>}
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </section>
  );
}
