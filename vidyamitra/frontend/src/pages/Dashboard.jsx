import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const QUICK_ACTIONS = [
  { label:'Start Career Journey', desc:'Begin with resume analysis and career planning', icon:'bi-file-person', color:'#6c47ff', path:'/resume' },
  { label:'Skill Evaluation', desc:'Assess your skills vs job requirements', icon:'bi-bullseye', color:'#f59e0b', path:'/evaluate' },
  { label:'Learning Plan', desc:'Get personalized training roadmap', icon:'bi-map', color:'#22c55e', path:'/plan' },
  { label:'Practice Quiz', desc:'Test your knowledge with AI quizzes', icon:'bi-patch-question', color:'#ef4444', path:'/quiz' },
];

const MORE_ACTIONS = [
  { label:'Mock Interview', icon:'bi-mic', path:'/interview' },
  { label:'Job Matching', icon:'bi-briefcase', path:'/jobs' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/progress').then(r => setProgress(r.data)).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  const stats = [
    { label:'Skills Assessed', value: user?.skillsAssessed || progress?.stats?.skillsAssessed || 0, icon:'bi-lightning', suffix:'', note:'+3 this week' },
    { label:'Achievements', value: user?.achievements?.length || progress?.stats?.achievements || 0, icon:'bi-trophy', suffix:'', note:'New badge earned!' },
    { label:'Profile Score', value: user?.profileScore || progress?.stats?.profileScore || 0, icon:'bi-graph-up-arrow', suffix:'%', note:'+1% this month' },
    { label:'Streak Days', value: user?.streakDays || progress?.stats?.streakDays || 0, icon:'bi-fire', suffix:'', note:'Keep it up!' },
  ];

  const recentActivity = [
    { text:'Completed Resume Analysis', time:'2 hours ago', icon:'bi-file-check', color:'var(--vm-primary)' },
    { text:'Started JavaScript Course', time:'1 day ago', icon:'bi-book', color:'var(--vm-warning)' },
    { text:'Earned "Profile Builder" Badge', time:'3 days ago', icon:'bi-award', color:'#f59e0b' },
    { text:'Scored 92% in React Quiz', time:'1 week ago', icon:'bi-patch-check', color:'#22c55e' },
  ];

  return (
    <div className="vm-page vm-fade-in">
      {/* Hero Banner */}
      <div className="vm-hero">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h2 style={{ fontFamily:'var(--font-display)', fontSize:'1.6rem', fontWeight:700, marginBottom:'0.25rem' }}>
              Welcome back, {user?.firstName}! 👋
            </h2>
            <p style={{ opacity:0.85, fontSize:'0.9rem' }}>Ready to advance your career today?</p>
          </div>
          <div style={{ background:'rgba(255,255,255,0.15)', borderRadius:'var(--vm-radius-sm)', padding:'0.75rem 1rem', textAlign:'right', backdropFilter:'blur(8px)' }}>
            <div style={{ fontWeight:700 }}>{user?.firstName} {user?.lastName}</div>
            <div style={{ fontSize:'0.8rem', opacity:0.85 }}>{user?.email}</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {stats.map((s, i) => (
          <div key={i} className="col-6 col-md-3">
            <div className="vm-stat">
              <i className={`bi ${s.icon}`} style={{ fontSize:'1.5rem', color:'var(--vm-primary)', marginBottom:'0.5rem', display:'block' }}></i>
              <div className="vm-stat-value">{s.value}{s.suffix}</div>
              <div className="vm-stat-label">{s.label}</div>
              <div style={{ fontSize:'0.7rem', color:'var(--vm-success)', marginTop:'0.3rem', fontWeight:600 }}>{s.note}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        {/* Quick Actions */}
        <div className="col-md-7">
          <div className="vm-card p-4">
            <h5 style={{ fontFamily:'var(--font-display)', fontWeight:700, marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <i className="bi bi-rocket-takeoff" style={{ color:'var(--vm-primary)' }}></i> Quick Actions
            </h5>
            <div className="row g-3">
              {QUICK_ACTIONS.map((a, i) => (
                <div key={i} className="col-6">
                  <div onClick={() => navigate(a.path)} style={{ padding:'1rem', borderRadius:'var(--vm-radius-sm)', border:'1.5px solid var(--vm-border)', cursor:'pointer', transition:'all 0.2s', background:'var(--vm-white)' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor=a.color; e.currentTarget.style.background='rgba(108,71,255,0.03)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor='var(--vm-border)'; e.currentTarget.style.background='var(--vm-white)'; }}>
                    <i className={`bi ${a.icon}`} style={{ fontSize:'1.4rem', color:a.color, display:'block', marginBottom:'0.5rem' }}></i>
                    <div style={{ fontWeight:600, fontSize:'0.875rem', marginBottom:'0.2rem' }}>{a.label}</div>
                    <div style={{ fontSize:'0.75rem', color:'var(--vm-text-muted)' }}>{a.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity + More Actions */}
        <div className="col-md-5">
          <div className="vm-card p-4 mb-3">
            <h6 style={{ fontFamily:'var(--font-display)', fontWeight:700, marginBottom:'1rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <i className="bi bi-clock-history" style={{ color:'var(--vm-primary)' }}></i> Recent Activity
            </h6>
            {recentActivity.map((a, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.6rem 0', borderBottom: i < recentActivity.length-1 ? '1px solid var(--vm-border)':'none' }}>
                <div style={{ width:32, height:32, borderRadius:'50%', background:'var(--vm-gray-100)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <i className={`bi ${a.icon}`} style={{ color:a.color, fontSize:'0.9rem' }}></i>
                </div>
                <div>
                  <div style={{ fontSize:'0.8rem', fontWeight:600, color:'var(--vm-text)' }}>{a.text}</div>
                  <div style={{ fontSize:'0.7rem', color:'var(--vm-text-muted)' }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="vm-card p-4">
            <h6 style={{ fontFamily:'var(--font-display)', fontWeight:700, marginBottom:'1rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <i className="bi bi-grid" style={{ color:'var(--vm-primary)' }}></i> More Actions
            </h6>
            {MORE_ACTIONS.map((a, i) => (
              <div key={i} onClick={() => navigate(a.path)} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.75rem 0', borderBottom: i < MORE_ACTIONS.length-1 ? '1px solid var(--vm-border)':'none', cursor:'pointer', transition:'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color='var(--vm-primary)'}
                onMouseLeave={e => e.currentTarget.style.color='var(--vm-text)'}>
                <div style={{ display:'flex', alignItems:'center', gap:'0.6rem', fontWeight:600, fontSize:'0.875rem' }}>
                  <i className={`bi ${a.icon}`}></i> {a.label}
                </div>
                <i className="bi bi-arrow-right"></i>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recommended */}
      <div className="vm-card p-4 mt-4">
        <h5 style={{ fontFamily:'var(--font-display)', fontWeight:700, marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
          <i className="bi bi-stars" style={{ color:'#f59e0b' }}></i> Recommended for You
        </h5>
        <div className="row g-3">
          {[
            { title:'Complete Your Profile', desc:'Add your work experience to get better job matches', pct:75, cta:'Complete Now', ctaColor:'var(--vm-primary)', path:'/resume' },
            { title:'Take Skill Assessment', desc:'Evaluate your JavaScript skills to unlock new opportunities', pct:0, cta:'Start Assessment', ctaColor:'#22c55e', path:'/evaluate' },
            { title:'Practice Interview', desc:'Prepare for your next interview with AI-powered practice', pct:25, cta:'Continue', ctaColor:'#a78bfa', path:'/interview' },
          ].map((r, i) => (
            <div key={i} className="col-md-4">
              <div style={{ border:'1px solid var(--vm-border)', borderRadius:'var(--vm-radius-sm)', padding:'1rem' }}>
                <div style={{ fontWeight:700, fontSize:'0.875rem', marginBottom:'0.3rem' }}>{r.title}</div>
                <div style={{ fontSize:'0.75rem', color:'var(--vm-text-muted)', marginBottom:'0.75rem' }}>{r.desc}</div>
                <button onClick={() => navigate(r.path)} className="btn-vm-primary" style={{ background:r.ctaColor, fontSize:'0.8rem', padding:'0.4rem 1rem', marginBottom:'0.6rem' }}>{r.cta}</button>
                <div className="vm-progress"><div className="vm-progress-bar" style={{ width:`${r.pct}%`, background:r.ctaColor }}></div></div>
                <div style={{ fontSize:'0.7rem', color:'var(--vm-text-muted)', marginTop:'0.3rem', textAlign:'right' }}>{r.pct}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
