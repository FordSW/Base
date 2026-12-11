import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Header, Footer, Toasts } from './components/chrome';
import { useApp } from './store';
import Landing from './pages/Landing';
import Curriculum from './pages/Curriculum';
import Docs from './pages/Docs';
import Theory from './pages/Theory';
import TrackB from './pages/TrackB';
import Login from './pages/Login';
import EntryTest from './pages/EntryTest';
import Dashboard from './pages/Dashboard';
import ModulePage from './pages/ModulePage';
import LessonPage from './pages/LessonPage';
import Labs from './pages/Labs';
import LabDetail from './pages/LabDetail';
import CTF from './pages/CTF';
import Portfolio from './pages/Portfolio';
import Mentor from './pages/Mentor';
import Author from './pages/Author';
import Admin from './pages/Admin';

function Require({ roles, children }: { roles: string[]; children: React.ReactElement }) {
  const { s } = useApp();
  const loc = useLocation();
  if (!s.user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (!roles.includes(s.user.role)) {
    return (
      <div className="wrap page">
        <div className="empty">
          <div className="ic">🔒</div>
          <h3>Раздел недоступен для роли «{s.user.role}»</h3>
          <p>Переключите роль на странице входа, чтобы посмотреть консоль.</p>
        </div>
      </div>
    );
  }
  return children;
}

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/curriculum" element={<Curriculum />} />
        <Route path="/theory" element={<Theory />} />
        <Route path="/theory/:slug" element={<Theory />} />
        <Route path="/track-b" element={<TrackB />} />
        <Route path="/docs/*" element={<Docs />} />
        <Route path="/login" element={<Login />} />
        <Route path="/test" element={<EntryTest />} />

        <Route path="/app" element={<Require roles={['student', 'mentor', 'author', 'admin']}><Dashboard /></Require>} />
        <Route path="/app/learn/:moduleId" element={<Require roles={['student', 'mentor', 'author', 'admin']}><ModulePage /></Require>} />
        <Route path="/app/lesson/:moduleId/:lessonId" element={<Require roles={['student', 'mentor', 'author', 'admin']}><LessonPage /></Require>} />
        <Route path="/app/labs" element={<Require roles={['student', 'mentor', 'author', 'admin']}><Labs /></Require>} />
        <Route path="/app/labs/:labId" element={<Require roles={['student', 'mentor', 'author', 'admin']}><LabDetail /></Require>} />
        <Route path="/app/ctf" element={<Require roles={['student', 'mentor', 'author', 'admin']}><CTF /></Require>} />
        <Route path="/app/portfolio" element={<Require roles={['student', 'mentor', 'author', 'admin']}><Portfolio /></Require>} />
        <Route path="/app/mentor" element={<Require roles={['mentor', 'admin']}><Mentor /></Require>} />
        <Route path="/app/author" element={<Require roles={['author', 'admin']}><Author /></Require>} />
        <Route path="/app/admin" element={<Require roles={['admin']}><Admin /></Require>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
      <Toasts />
    </>
  );
}
