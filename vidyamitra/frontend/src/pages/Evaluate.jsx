import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const DOMAINS = [
  { id:'it', name:'Information Technology', icon:'<>', desc:'Software development, cybersecurity, data science, and tech innovation', roles:['Software Engineer','Data Scientist','DevOps Engineer','Frontend Developer','Backend Developer','ML Engineer'] },
  { id:'finance', name:'Finance & Banking', icon:'$', desc:'Financial analysis, investment banking, accounting, and fintech', roles:['Financial Analyst','Business Analyst'] },
  { id:'sales', name:'Sales & Marketing', icon:'📈', desc:'Business development, digital marketing, customer relations', roles:['Product Manager','Business Analyst'] },
  { id:'data', name:'Data & Analytics', icon:'📊', desc:'Data analysis, machine learning, business intelligence', roles:['Data Scientist','Data Analyst','ML Engineer'] },
];

const ALL_ROLES = [
  { name:'Software Engineer', demand:'High', salary:'$75k-$120k', skills:['JavaScript','Python','React','Node.js','SQL','Git'] },
  { name:'Data Scientist', demand:'High', salary:'$80k-$140k', skills:['Python','Machine Learning','SQL','TensorFlow','Statistics'] },
  { name:'DevOps Engineer', demand:'High', salary:'$80k-$130k', skills:['AWS','Docker','Kubernetes','Linux','CI/CD'] },
  { name:'Frontend Developer', demand:'High', salary:'$65k-$110k', skills:['JavaScript','React','HTML','CSS','TypeScript'] },
  { name:'Backend Developer', demand:'High', salary:'$70k-$120k', skills:['Node.js','Python','SQL','MongoDB','REST API'] },
  { name:'ML Engineer', demand:'Very High', salary:'$90k-$150k', skills:['Python','TensorFlow','PyTorch','Machine Learning'] },
  { name:'Product Manager', demand:'Medium', salary:'$90k-$150k', skills:['Agile','Analytics','Communication','Leadership'] },
  { name:'Data Analyst', demand:'Medium', salary:'$55k-$90k', skills:['SQL','Python','Excel','Tableau','Statistics'] },
  { name:'Business Analyst', demand:'Medium', salary:'$60k-$95k', skills:['SQL','Excel','Communication','Agile'] },
  { name:'Financial Analyst', demand:'Medium', salary:'$60k-$100k', skills:['Excel','SQL','Financial Modeling','Python'] },
];

export default function Evaluate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('domain'); // domain | role | eligibility
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);
  const [eligibility, setEligibility] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userSkills, setUserSkills] = useState([]);

  useEffect(() => {
    api.get('/resume/me').then(r => {
      if (r.data.resume?.parsedData?.skills) setUserSkills(r.data.resume.parsedData.skills);
    }).catch(()=>{});
  }, []);

  const filteredRoles = ALL_ROLES.filter(r => {
    const domainRoles = selectedDomain ? DOMAINS.find(d=>d.id===selectedDomain)?.roles : null;
    const inDomain = !domainRoles || domainRoles.includes(r.name);
    const matchSearch = !searchTerm || r.name.toLowerCase().includes(searchTerm.toLowerCase()) || r.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    return inDomain && matchSearch;
  });

  const checkEligibility = async () => {
    setLoading(true);
    try {
      const res = await api.post('/evaluate/eligibility', { jobRole: selectedRole.name, userSkills });
      setEligibility(res.data);
      setStep('eligibility');
    } catch(e) { alert('Error checking eligibility'); }
    finally { setLoading(false); }
  };

  if (step === 'eligibility' && eligibility) return (
    <div className="vm-page vm-fade-in">
      <div className="d-flex align-items-center gap-3 mb-4">
        <button className="btn-vm-ghost" onClick={() => setStep('role')}><i className="bi bi-arrow-left"></i></button>
        <div>
          <h3 className="font-display mb-0" style={{ color:'var(--vm-primary)' }}>Eligibility Check</h3>
          <p className="mb-0" style={{ color:'var(--vm-text-muted)', fontSize:'0.875rem' }}>Role: {selectedRole.name}</p>
        </div>
      </div>

      <div className="vm-card p-4 mb-4" style={{ textAlign:'center', background: eligibility.score >= 60 ? 'linear-gradient(135deg,#dcfce7,#bbf7d0)' : eligibility.score >= 30 ? 'linear-gradient(135deg,#fef3c7,#fde68a)' : 'linear-gradient(135deg,#fee2e2,#fecaca)', border:'none' }}>
        <h5 style={{ color: eligibility.score>=60?'#065f46':eligibility.score>=30?'#92400e':'#991b1b' }}>Skills Match Score</h5>
        <div style={{ fontSize:'4rem', fontWeight:800, fontFamily:'var(--font-display)', color: eligibility.score>=60?'#16a34a':eligibility.score>=30?'#d97706':'#dc2626' }}>{eligibility.score}%</div>
        <div style={{ fontSize:'0.875rem', color:'var(--vm-text-muted)' }}>{eligibility.matched} out of {eligibility.total} required skills matched</div>
        <div className="vm-progress mt-3" style={{ height:'10px', background:'rgba(255,255,255,0.5)' }}>
          <div className="vm-progress-bar" style={{ width:`${eligibility.score}%`, background: eligibility.score>=60?'#22c55e':eligibility.score>=30?'#f59e0b':'#ef4444' }}></div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="vm-card p-4 h-100">
            <h6 className="font-display mb-3"><i className="bi bi-check-circle-fill text-success me-2"></i>Your Strengths</h6>
            {eligibility.matchedSkills.length === 0 ? <p style={{ color:'var(--vm-text-muted)', fontSize:'0.875rem' }}>No skills matched yet.</p>
              : eligibility.matchedSkills.map(s => <div key={s} style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.4rem', fontSize:'0.875rem' }}><i className="bi bi-person-check" style={{ color:'var(--vm-success)' }}></i><span className="vm-chip vm-chip-success">{s}</span></div>)}
          </div>
        </div>
        <div className="col-md-6">
          <div className="vm-card p-4 h-100">
            <h6 className="font-display mb-3"><i className="bi bi-exclamation-circle" style={{ color:'#f59e0b' }}></i> Skills to Develop</h6>
            {eligibility.missingSkills.map(s => <div key={s} style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.4rem', fontSize:'0.875rem' }}><i className="bi bi-arrow-up-circle" style={{ color:'#f59e0b' }}></i><span className="vm-chip vm-chip-danger">{s}</span></div>)}
          </div>
        </div>
      </div>

      <div className="vm-card p-4 mb-4">
        <h6 className="font-display mb-3"><i className="bi bi-graph-up-arrow me-2" style={{ color:'var(--vm-primary)' }}></i>Personalized Recommendations</h6>
        {eligibility.recommendations.map((r,i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.75rem', borderRadius:'var(--vm-radius-sm)', background:'var(--vm-gray-100)', marginBottom:'0.5rem', fontSize:'0.875rem' }}>
            <i className="bi bi-lightbulb" style={{ color:'var(--vm-primary)', fontSize:'1.1rem', flexShrink:0 }}></i>{r}
          </div>
        ))}
      </div>

      <div className="d-flex gap-3 justify-content-center">
        <button className="btn-vm-ghost" onClick={() => { setStep('role'); setEligibility(null); }}><i className="bi bi-arrow-left"></i> Choose Different Role</button>
        <button className="btn-vm-primary" onClick={() => navigate('/plan')}><i className="bi bi-map"></i> Create Learning Plan <i className="bi bi-arrow-right"></i></button>
      </div>
    </div>
  );

  if (step === 'role') return (
    <div className="vm-page vm-fade-in">
      <div className="d-flex align-items-center gap-3 mb-4">
        <button className="btn-vm-ghost" onClick={() => setStep('domain')}><i className="bi bi-arrow-left"></i></button>
        <div>
          <h3 className="font-display mb-0" style={{ color:'var(--vm-primary)' }}>Select Your Desired Job Role</h3>
          <p className="mb-0" style={{ color:'var(--vm-text-muted)', fontSize:'0.875rem' }}>Choose the specific role you're targeting</p>
        </div>
      </div>

      <div className="mb-4" style={{ position:'relative' }}>
        <i className="bi bi-search" style={{ position:'absolute', left:'1rem', top:'50%', transform:'translateY(-50%)', color:'var(--vm-text-muted)' }}></i>
        <input className="vm-input" style={{ paddingLeft:'2.75rem' }} placeholder="Search job roles, skills, or keywords..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} />
      </div>

      <div className="row g-3">
        {filteredRoles.map(role => (
          <div key={role.name} className="col-md-4">
            <div onClick={() => setSelectedRole(role)} className="vm-card p-3" style={{ cursor:'pointer', border: selectedRole?.name===role.name ? '2px solid var(--vm-primary)' : '1px solid var(--vm-border)', background: selectedRole?.name===role.name ? 'var(--vm-primary-light)' : 'var(--vm-white)', transition:'all 0.2s' }}>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div style={{ fontWeight:700, fontSize:'0.95rem' }}>{role.name}</div>
                <span className="vm-badge" style={{ background: role.demand==='Very High'?'#d1fae5':role.demand==='High'?'#dbeafe':'#fef3c7', color: role.demand==='Very High'?'#065f46':role.demand==='High'?'#1d4ed8':'#92400e', fontSize:'0.65rem' }}>{role.demand}</span>
              </div>
              <div style={{ fontSize:'0.8rem', color:'var(--vm-text-muted)', marginBottom:'0.75rem' }}>
                <i className="bi bi-graph-up-arrow me-1"></i>{role.salary}
              </div>
              <div style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--vm-text-muted)', marginBottom:'0.4rem' }}>Key Skills Required:</div>
              <div>{role.skills.slice(0,4).map(s=><span key={s} className="vm-chip" style={{ fontSize:'0.7rem' }}>{s}</span>)}{role.skills.length>4&&<span style={{ fontSize:'0.7rem', color:'var(--vm-text-muted)' }}>+{role.skills.length-4} more</span>}</div>
            </div>
          </div>
        ))}
      </div>

      {selectedRole && (
        <div style={{ position:'sticky', bottom:'1.5rem', textAlign:'center', marginTop:'2rem' }}>
          <button className="btn-vm-primary" onClick={checkEligibility} disabled={loading} style={{ padding:'0.85rem 2.5rem', fontSize:'1rem', boxShadow:'0 8px 32px rgba(108,71,255,0.35)' }}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Checking…</> : <><i className="bi bi-bullseye"></i> Check Eligibility for {selectedRole.name}</>}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="vm-page vm-fade-in">
      <div style={{ textAlign:'center', marginBottom:'2rem' }}>
        <div style={{ fontSize:'2.5rem', marginBottom:'0.5rem' }}>🎯</div>
        <h2 className="font-display" style={{ color:'var(--vm-primary)' }}>Select Your Domain of Interest</h2>
        <p style={{ color:'var(--vm-text-muted)' }}>Choose the industry domain that aligns with your career goals.</p>
      </div>
      <div className="row g-3">
        {DOMAINS.map(d => (
          <div key={d.id} className="col-md-6">
            <div onClick={() => { setSelectedDomain(d.id); setStep('role'); }} className="vm-card p-4" style={{ cursor:'pointer', transition:'all 0.2s' }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--vm-primary)'; e.currentTarget.style.transform='translateY(-3px)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--vm-border)'; e.currentTarget.style.transform='none'; }}>
              <div style={{ fontSize:'2rem', marginBottom:'0.75rem' }}>{d.icon}</div>
              <h5 className="font-display" style={{ color:'var(--vm-primary)', marginBottom:'0.5rem' }}>{d.name}</h5>
              <p style={{ color:'var(--vm-text-muted)', fontSize:'0.85rem', marginBottom:'1rem' }}>{d.desc}</p>
              <div style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--vm-text-muted)', marginBottom:'0.5rem' }}>Popular Roles:</div>
              <div>{d.roles.slice(0,4).map(r=><span key={r} className="vm-chip" style={{ fontSize:'0.7rem' }}>{r}</span>)}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ textAlign:'center', marginTop:'1.5rem' }}>
        <button className="btn-vm-ghost" onClick={() => { setSelectedDomain(null); setStep('role'); }}><i className="bi bi-grid"></i> Browse All Roles</button>
      </div>
    </div>
  );
}
