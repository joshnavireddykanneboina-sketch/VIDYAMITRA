import React, { useState, useEffect } from 'react';
import api from '../utils/api';

export default function Plan() {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [jobRole, setJobRole] = useState('');
  const [skills, setSkills] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Try to auto-load from stored eligibility
    const stored = localStorage.getItem('vm_eligibility');
    const storedRole = localStorage.getItem('vm_role');
    if (stored && storedRole) {
      const elig = JSON.parse(stored);
      generatePlan(storedRole, elig.missingSkills || []);
    }
  }, []);

  const generatePlan = async (role, missingSkills) => {
    setLoading(true); setError('');
    try {
      const res = await api.post('/evaluate/training-plan', { jobRole: role || jobRole, missingSkills: missingSkills || skills.split(',').map(s=>s.trim()).filter(Boolean) });
      setPlan(res.data);
    } catch(e) { setError('Failed to generate plan. Please try again.'); }
    finally { setLoading(false); }
  };

  const handleSubmit = e => { e.preventDefault(); generatePlan(jobRole, skills.split(',').map(s=>s.trim()).filter(Boolean)); };

  if (loading) return (
    <div className="vm-page" style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh' }}>
      <div className="vm-spinner mb-3"></div>
      <h5 className="font-display" style={{ color:'var(--vm-primary)' }}>Generating Your Learning Plan…</h5>
      <p style={{ color:'var(--vm-text-muted)' }}>AI is crafting a personalized 4-week roadmap for you</p>
    </div>
  );

  if (plan) return (
    <div className="vm-page vm-fade-in">
      <div className="vm-hero mb-4">
        <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
          <div style={{ fontSize:'2.5rem' }}>🗺️</div>
          <div>
            <h2 className="font-display mb-1">4-Week Learning Journey</h2>
            <p style={{ opacity:0.85, margin:0, fontSize:'0.875rem' }}>Structured plan with curated resources and practical exercises • Role: {plan.jobRole}</p>
          </div>
        </div>
      </div>

      <h5 className="font-display mb-3" style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
        <i className="bi bi-calendar3" style={{ color:'var(--vm-primary)' }}></i> Weekly Schedule
      </h5>

      {plan.plan.map((week, i) => (
        <div key={i} className="vm-week-card">
          <div className="vm-week-header">
            <div className="vm-week-num">W{week.week}</div>
            <div>
              <div style={{ fontWeight:700, fontSize:'1.1rem' }}>{week.skill}</div>
              <div style={{ opacity:0.85, fontSize:'0.8rem' }}>Master {week.skill} to excel as a {plan.jobRole}. This week focuses on beginner-level concepts essential for your target role.</div>
            </div>
          </div>
          <div className="vm-week-body">
            <div className="row g-4">
              <div className="col-md-6">
                <div style={{ fontSize:'0.8rem', fontWeight:700, color:'var(--vm-primary)', marginBottom:'0.75rem', display:'flex', alignItems:'center', gap:'0.4rem' }}>
                  <i className="bi bi-list-task"></i> Tasks
                </div>
                <ul style={{ listStyle:'none', padding:0, margin:0 }}>
                  {week.tasks.map((t,j)=>(
                    <li key={j} style={{ display:'flex', alignItems:'flex-start', gap:'0.5rem', marginBottom:'0.5rem', fontSize:'0.875rem' }}>
                      <i className="bi bi-check2-circle" style={{ color:'var(--vm-primary)', flexShrink:0, marginTop:'1px' }}></i>{t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="col-md-6">
                <div style={{ fontSize:'0.8rem', fontWeight:700, color:'var(--vm-primary)', marginBottom:'0.75rem', display:'flex', alignItems:'center', gap:'0.4rem' }}>
                  <i className="bi bi-play-circle"></i> Primary Learning Resource
                </div>
                <a href={`https://www.youtube.com/watch?v=${week.resource.videoId}`} target="_blank" rel="noopener noreferrer" style={{ display:'block', textDecoration:'none', border:'1px solid var(--vm-border)', borderRadius:'var(--vm-radius-sm)', padding:'0.9rem', background:'var(--vm-gray-100)', transition:'all 0.2s' }}
                  onMouseEnter={e=>{e.currentTarget.style.background='var(--vm-primary-light)'; e.currentTarget.style.borderColor='var(--vm-primary)';}}
                  onMouseLeave={e=>{e.currentTarget.style.background='var(--vm-gray-100)'; e.currentTarget.style.borderColor='var(--vm-border)';}}>
                  <div style={{ display:'flex', gap:'0.75rem', alignItems:'flex-start' }}>
                    <div style={{ width:40, height:40, borderRadius:'var(--vm-radius-sm)', background:'#ff0000', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <i className="bi bi-play-fill" style={{ color:'white', fontSize:'1.1rem' }}></i>
                    </div>
                    <div>
                      <div style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--vm-text)', marginBottom:'0.25rem' }}>{week.resource.title}</div>
                      <div style={{ fontSize:'0.75rem', color:'var(--vm-text-muted)', display:'flex', gap:'0.75rem' }}>
                        <span><i className="bi bi-person me-1"></i>{week.resource.channel}</span>
                        <span><i className="bi bi-clock me-1"></i>{week.resource.duration}</span>
                        <span><i className="bi bi-bar-chart me-1"></i>{week.resource.level}</span>
                      </div>
                    </div>
                    <i className="bi bi-arrow-right ms-auto" style={{ color:'var(--vm-primary)' }}></i>
                  </div>
                </a>

                <div style={{ fontSize:'0.8rem', fontWeight:700, color:'var(--vm-primary)', marginTop:'1rem', marginBottom:'0.5rem', display:'flex', alignItems:'center', gap:'0.4rem' }}>
                  <i className="bi bi-graph-up-arrow"></i> What You'll Learn
                </div>
                <ul style={{ listStyle:'none', padding:0, margin:0 }}>
                  {week.outcomes.map((o,j)=>(
                    <li key={j} style={{ display:'flex', alignItems:'flex-start', gap:'0.5rem', marginBottom:'0.4rem', fontSize:'0.8rem', color:'var(--vm-text-muted)' }}>
                      <i className="bi bi-dot" style={{ color:'var(--vm-primary)', flexShrink:0, fontSize:'1.2rem', marginTop:'-3px' }}></i>{o}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ))}

      <div style={{ textAlign:'center', marginTop:'1.5rem' }}>
        <button className="btn-vm-ghost" onClick={() => setPlan(null)}><i className="bi bi-arrow-clockwise"></i> Regenerate Plan</button>
      </div>
    </div>
  );

  return (
    <div className="vm-page vm-fade-in">
      <div style={{ textAlign:'center', marginBottom:'2rem' }}>
        <div style={{ fontSize:'2.5rem', marginBottom:'0.5rem' }}>🗺️</div>
        <h2 className="font-display" style={{ color:'var(--vm-primary)' }}>Generate Your Learning Plan</h2>
        <p style={{ color:'var(--vm-text-muted)' }}>Enter your target role and skills to develop to get a personalized 4-week roadmap</p>
      </div>
      {error && <div className="vm-alert vm-alert-danger mb-4"><i className="bi bi-exclamation-circle"></i>{error}</div>}
      <form onSubmit={handleSubmit} className="vm-card p-4" style={{ maxWidth:560, margin:'0 auto' }}>
        <div className="mb-3">
          <label className="vm-label">Target Job Role</label>
          <input className="vm-input" value={jobRole} onChange={e=>setJobRole(e.target.value)} placeholder="e.g., Software Engineer, Data Scientist" required />
        </div>
        <div className="mb-4">
          <label className="vm-label">Skills to Develop (comma-separated)</label>
          <input className="vm-input" value={skills} onChange={e=>setSkills(e.target.value)} placeholder="e.g., React, Python, SQL, Docker" />
          <small style={{ color:'var(--vm-text-muted)', fontSize:'0.75rem' }}>Leave blank to use skills from your resume evaluation</small>
        </div>
        <button type="submit" className="btn-vm-primary" style={{ width:'100%', justifyContent:'center' }}>
          <i className="bi bi-map"></i> Generate Learning Plan
        </button>
      </form>
    </div>
  );
}
