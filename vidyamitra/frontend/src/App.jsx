import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Resume from './pages/Resume';
import Evaluate from './pages/Evaluate';
import Plan from './pages/Plan';
import Quiz from './pages/Quiz';
import Interview from './pages/Interview';
import Jobs from './pages/Jobs';
import Progress from './pages/Progress';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--vm-gray-100)' }}>
      <div style={{ textAlign:'center' }}>
        <div className="vm-spinner mx-auto mb-3"></div>
        <p style={{ color:'var(--vm-text-muted)', fontFamily:'var(--font-body)' }}>Loading VidyāMitra…</p>
      </div>
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="resume" element={<Resume />} />
            <Route path="evaluate" element={<Evaluate />} />
            <Route path="plan" element={<Plan />} />
            <Route path="quiz" element={<Quiz />} />
            <Route path="interview" element={<Interview />} />
            <Route path="jobs" element={<Jobs />} />
            <Route path="progress" element={<Progress />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
