import React, { createContext, useContext, useEffect, useReducer, useRef, useState } from 'react';
import { initialMastery } from './data/curriculum';

export type Role = 'guest' | 'student' | 'mentor' | 'author' | 'admin';
export type User = { name: string; handle: string; role: Role; level: number; minor: boolean };

type Toast = { id: number; text: string; kind: 'ok' | 'err' | 'warn' };

type State = {
  user: User | null;
  theme: 'dark' | 'light';
  xp: number;
  dailyXp: number;
  day: string;
  streak: number;
  mastery: Record<string, number>;
  completed: string[];
  attempts: Record<string, number>;
  hintsUsed: Record<string, number>;
  ethics: { code: boolean; guardian: boolean };
  ctfSolved: string[];
  flags: Record<string, boolean>;
  reviewsDone: string[];
  visibility: Record<string, 'public' | 'private'>;
  frozen: boolean;
  labs: { id: string; type: string; startedAt: number }[];
};

const today = () => new Date().toISOString().slice(0, 10);

const initial: State = {
  user: null,
  theme: 'dark',
  xp: 1240,
  dailyXp: 180,
  day: today(),
  streak: 12,
  mastery: { ...initialMastery },
  completed: ['comp-1', 'comp-2', 'py-oop', 'git-1', 'http-security', 'sec-1'],
  attempts: {},
  hintsUsed: {},
  ethics: { code: false, guardian: false },
  ctfSolved: ['c1'],
  flags: {},
  reviewsDone: [],
  visibility: {},
  frozen: false,
  labs: [],
};

const KEY = 'secdev:v1';

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial;
    const s = JSON.parse(raw);
    return { ...initial, ...s, day: s.day === today() ? s.day : today(), dailyXp: s.day === today() ? s.dailyXp : 0 };
  } catch {
    return initial;
  }
}

type Action =
  | { t: 'login'; user: User }
  | { t: 'logout' }
  | { t: 'theme' }
  | { t: 'xp'; n: number }
  | { t: 'mastery'; id: string; v: number }
  | { t: 'complete'; lesson: string }
  | { t: 'attempt'; task: string }
  | { t: 'hint'; task: string }
  | { t: 'ethics'; code?: boolean; guardian?: boolean }
  | { t: 'solve'; chal: string }
  | { t: 'flag'; key: string; on: boolean }
  | { t: 'review'; id: string }
  | { t: 'vis'; key: string }
  | { t: 'freeze'; on: boolean }
  | { t: 'lab.start'; id: string; type: string }
  | { t: 'lab.stop'; id: string };

function reducer(s: State, a: Action): State {
  let n: State;
  switch (a.t) {
    case 'login': n = { ...s, user: a.user }; break;
    case 'logout': n = { ...s, user: null }; break;
    case 'theme': n = { ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }; break;
    case 'xp': {
      const room = Math.max(0, 500 - s.dailyXp);
      const add = Math.min(a.n, room);
      n = { ...s, xp: s.xp + add, dailyXp: s.dailyXp + add };
      break;
    }
    case 'mastery': n = { ...s, mastery: { ...s.mastery, [a.id]: Math.max(s.mastery[a.id] ?? 0, a.v) } }; break;
    case 'complete': n = s.completed.includes(a.lesson) ? s : { ...s, completed: [...s.completed, a.lesson] }; break;
    case 'attempt': n = { ...s, attempts: { ...s.attempts, [a.task]: (s.attempts[a.task] ?? 0) + 1 } }; break;
    case 'hint': n = { ...s, hintsUsed: { ...s.hintsUsed, [a.task]: (s.hintsUsed[a.task] ?? 0) + 1 } }; break;
    case 'ethics':
      n = { ...s, ethics: { code: a.code ?? s.ethics.code, guardian: a.guardian ?? s.ethics.guardian } }; break;
    case 'solve': n = s.ctfSolved.includes(a.chal) ? s : { ...s, ctfSolved: [...s.ctfSolved, a.chal] }; break;
    case 'flag': n = { ...s, flags: { ...s.flags, [a.key]: a.on } }; break;
    case 'review': n = s.reviewsDone.includes(a.id) ? s : { ...s, reviewsDone: [...s.reviewsDone, a.id] }; break;
    case 'vis': n = { ...s, visibility: { ...s.visibility, [a.key]: s.visibility[a.key] === 'public' ? 'private' : 'public' } }; break;
    case 'freeze': n = { ...s, frozen: a.on }; break;
    case 'lab.start':
      n = s.labs.some(l => l.id === a.id) ? s
        : { ...s, labs: [...s.labs, { id: a.id, type: a.type, startedAt: Date.now() }] };
      break;
    case 'lab.stop': n = { ...s, labs: s.labs.filter(l => l.id !== a.id) }; break;
    default: return s;
  }
  return n;
}

type Ctx = {
  s: State;
  d: React.Dispatch<Action>;
  toasts: Toast[];
  toast: (text: string, kind?: 'ok' | 'err' | 'warn') => void;
  addXp: (n: number, reason?: string) => void;
};

const AppCtx = createContext<Ctx>(null as any);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [s, d] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const tid = useRef(0);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* quota */ }
    document.documentElement.setAttribute('data-theme', s.theme);
  }, [s]);

  const toast = (text: string, kind: 'ok' | 'err' | 'warn' = 'ok') => {
    const id = ++tid.current;
    setToasts(t => [...t, { id, text, kind }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3800);
  };

  const addXp = (n: number, reason?: string) => {
    const room = Math.max(0, 500 - s.dailyXp);
    if (room <= 0) { toast(`Дневной лимит 500 XP исчерпан${reason ? ` (${reason})` : ''}. Завтра продолжим!`, 'warn'); return; }
    const add = Math.min(n, room);
    d({ t: 'xp', n });
    if (add < n) toast(`Начислено ${add} XP — дневной потолок 500 XP`, 'warn');
    else if (reason) toast(`+${add} XP · ${reason}`);
    else toast(`+${add} XP`);
  };

  return <AppCtx.Provider value={{ s, d, toasts, toast, addXp }}>{children}</AppCtx.Provider>;
}

export const useApp = () => useContext(AppCtx);
