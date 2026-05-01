import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally { setLoading(false); }
  };

  return (
    <div className="vm-auth-page">
      <div className="vm-auth-card vm-fade-in">
        <div style={{ textAlign:'center', marginBottom:'2rem' }}>
          <div style={{ fontSize:'3rem', marginBottom:'0.5rem' }}>🎓</div>
          <h1 className="font-display" style={{ fontSize:'1.8rem', color:'var(--vm-primary)', marginBottom:'0.25rem' }}>VidyāMitra</h1>
          <p style={{ fontSize:'0.75rem', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'var(--vm-text-muted)' }}>Intelligent Career Agent</p>
          <p style={{ marginTop:'0.75rem', color:'var(--vm-text-muted)', fontSize:'0.9rem' }}>Welcome back! 👋 Ready to advance your career?</p>
        </div>

        {error && <div className="vm-alert vm-alert-danger mb-3"><i className="bi bi-exclamation-circle"></i>{error}</div>}

        <form onSubmit={submit}>
          <div style={{ marginBottom:'1rem' }}>
            <label className="vm-label">Username or Email</label>
            <div style={{ position:'relative' }}>
              <i className="bi bi-person" style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--vm-text-muted)' }}></i>
              <input name="username" value={form.username} onChange={handle} placeholder="Enter your username" required className="vm-input" style={{ paddingLeft:'2.5rem' }} />
            </div>
          </div>
          <div style={{ marginBottom:'1.5rem' }}>
            <label className="vm-label">Password</label>
            <div style={{ position:'relative' }}>
              <i className="bi bi-lock" style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--vm-text-muted)' }}></i>
              <input name="password" type={showPw ? 'text' : 'password'} value={form.password} onChange={handle} placeholder="Enter your password" required className="vm-input" style={{ paddingLeft:'2.5rem', paddingRight:'2.75rem' }} />
              <button type="button" onClick={() => setShowPw(p=>!p)} style={{ position:'absolute', right:'0.9rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'var(--vm-text-muted)', cursor:'pointer', padding:0 }}>
                <i className={`bi ${showPw ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-vm-primary" style={{ width:'100%', justifyContent:'center', padding:'0.85rem' }}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Signing in…</> : <><i className="bi bi-box-arrow-in-right"></i> Sign In</>}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:'1.5rem', color:'var(--vm-text-muted)', fontSize:'0.875rem' }}>
          Don't have an account? <Link to="/register" style={{ color:'var(--vm-primary)', fontWeight:600, textDecoration:'none' }}>Sign up here</Link>
        </p>
      </div>
    </div>
  );
}
