import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName:'', lastName:'', username:'', email:'', password:'', confirmPassword:'' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handle = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register({ firstName:form.firstName, lastName:form.lastName, username:form.username, email:form.email, password:form.password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="vm-auth-page">
      <div className="vm-auth-card vm-fade-in" style={{ maxWidth:'520px' }}>
        <div style={{ textAlign:'center', marginBottom:'1.75rem' }}>
          <div style={{ fontSize:'2.5rem', marginBottom:'0.5rem' }}>🚀</div>
          <h1 className="font-display" style={{ fontSize:'1.7rem', color:'var(--vm-primary)', marginBottom:'0.2rem' }}>Join VidyāMitra</h1>
          <p style={{ fontSize:'0.7rem', fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase', color:'var(--vm-text-muted)' }}>Start Your Career Journey</p>
          <p style={{ marginTop:'0.6rem', color:'var(--vm-text-muted)', fontSize:'0.875rem' }}>Create your account to unlock your potential ⚡</p>
        </div>

        {error && <div className="vm-alert vm-alert-danger mb-3"><i className="bi bi-exclamation-circle"></i>{error}</div>}

        <form onSubmit={submit}>
          <div className="row g-3 mb-3">
            <div className="col-6">
              <label className="vm-label">First Name</label>
              <input name="firstName" value={form.firstName} onChange={handle} placeholder="John" required className="vm-input" />
            </div>
            <div className="col-6">
              <label className="vm-label">Last Name</label>
              <input name="lastName" value={form.lastName} onChange={handle} placeholder="Doe" required className="vm-input" />
            </div>
          </div>
          <div style={{ marginBottom:'1rem' }}>
            <label className="vm-label">Username</label>
            <div style={{ position:'relative' }}>
              <i className="bi bi-person" style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--vm-text-muted)' }}></i>
              <input name="username" value={form.username} onChange={handle} placeholder="johndoe" required className="vm-input" style={{ paddingLeft:'2.5rem' }} />
            </div>
          </div>
          <div style={{ marginBottom:'1rem' }}>
            <label className="vm-label">Email</label>
            <div style={{ position:'relative' }}>
              <i className="bi bi-envelope" style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--vm-text-muted)' }}></i>
              <input name="email" type="email" value={form.email} onChange={handle} placeholder="john@example.com" required className="vm-input" style={{ paddingLeft:'2.5rem' }} />
            </div>
          </div>
          <div style={{ marginBottom:'1rem' }}>
            <label className="vm-label">Password</label>
            <div style={{ position:'relative' }}>
              <i className="bi bi-lock" style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--vm-text-muted)' }}></i>
              <input name="password" type={showPw ? 'text' : 'password'} value={form.password} onChange={handle} placeholder="At least 6 characters" required className="vm-input" style={{ paddingLeft:'2.5rem', paddingRight:'2.75rem' }} />
              <button type="button" onClick={() => setShowPw(p=>!p)} style={{ position:'absolute', right:'0.9rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'var(--vm-text-muted)', cursor:'pointer', padding:0 }}>
                <i className={`bi ${showPw ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>
          <div style={{ marginBottom:'1.5rem' }}>
            <label className="vm-label">Confirm Password</label>
            <div style={{ position:'relative' }}>
              <i className="bi bi-lock-fill" style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--vm-text-muted)' }}></i>
              <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handle} placeholder="Confirm your password" required className="vm-input" style={{ paddingLeft:'2.5rem' }} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-vm-primary" style={{ width:'100%', justifyContent:'center', padding:'0.85rem' }}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Creating account…</> : <><i className="bi bi-rocket-takeoff"></i> Create Account</>}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:'1.5rem', color:'var(--vm-text-muted)', fontSize:'0.875rem' }}>
          Already have an account? <Link to="/login" style={{ color:'var(--vm-primary)', fontWeight:600, textDecoration:'none' }}>Sign in here</Link>
        </p>
      </div>
    </div>
  );
}
