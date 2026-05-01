import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const LOCATIONS = ['Nationwide','Remote','Bangalore','Mumbai','Delhi NCR','Hyderabad','Pune','Chennai'];
const JOB_TYPES = ['All Types','Full-time','Part-time','Contract'];

export default function Jobs() {
  const [skills, setSkills] = useState('');
  const [location, setLocation] = useState('Nationwide');
  const [type, setType] = useState('All Types');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    api.get('/resume/me').then(r => {
      if (r.data.resume?.parsedData?.skills) setSkills(r.data.resume.parsedData.skills.join(', '));
    }).catch(()=>{});
  }, []);

  const search = async () => {
    setLoading(true);
    try {
      const res = await api.get('/jobs', { params: { skills, location, type } });
      setJobs(res.data.jobs);
      setSearched(true);
    } catch(e) { alert('Failed to fetch jobs'); }
    finally { setLoading(false); }
  };

  return (
    <div className="vm-page vm-fade-in">
      <div className="mb-4">
        <h2 className="font-display" style={{ color:'var(--vm-primary)' }}>Job Opportunities</h2>
        <p style={{ color:'var(--vm-text-muted)' }}>Find jobs matching your skills and experience from Naukri and LinkedIn</p>
      </div>

      <div className="vm-card p-4 mb-4">
        <div className="row g-3">
          <div className="col-md-5">
            <label className="vm-label">Your Skills</label>
            <input className="vm-input" value={skills} onChange={e=>setSkills(e.target.value)} placeholder="e.g., python, react, sql" />
          </div>
          <div className="col-md-3">
            <label className="vm-label">Location</label>
            <select className="vm-input" value={location} onChange={e=>setLocation(e.target.value)}>
              {LOCATIONS.map(l=><option key={l}>{l}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <label className="vm-label">Job Type</label>
            <select className="vm-input" value={type} onChange={e=>setType(e.target.value)}>
              {JOB_TYPES.map(t=><option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <button className="btn-vm-primary w-100 justify-content-center" onClick={search} disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm"></span> : <><i className="bi bi-search"></i> Search</>}
            </button>
          </div>
        </div>
      </div>

      {searched && (
        <div>
          <div style={{ marginBottom:'1rem', fontWeight:600, color:'var(--vm-text)' }}>Found {jobs.length} Jobs <span style={{ color:'var(--vm-text-muted)', fontWeight:400, fontSize:'0.875rem' }}>Matching skills: {skills}</span></div>
          <div className="row g-3">
            {jobs.map(job => (
              <div key={job.id} className="col-md-4">
                <div className="vm-card p-3 h-100" style={{ display:'flex', flexDirection:'column' }}>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h6 style={{ fontWeight:700, marginBottom:0, color:'var(--vm-text)' }}>{job.title}</h6>
                    <span className="vm-badge" style={{ background: job.match>=70?'#d1fae5':job.match>=50?'#fef3c7':'#dbeafe', color: job.match>=70?'#065f46':job.match>=50?'#92400e':'#1d4ed8', flexShrink:0 }}>
                      ⭐ {job.match}%
                    </span>
                  </div>
                  <div style={{ fontSize:'0.8rem', color:'var(--vm-text-muted)', marginBottom:'0.25rem', display:'flex', alignItems:'center', gap:'0.4rem' }}>
                    <i className="bi bi-building"></i>{job.company}
                    <span style={{ background:job.platform==='Naukri'?'#fff7ed':'#eff6ff', color:job.platform==='Naukri'?'#c2410c':'#1d4ed8', borderRadius:'999px', padding:'0.1rem 0.5rem', fontSize:'0.65rem', fontWeight:700 }}>{job.platform}</span>
                  </div>
                  <div style={{ fontSize:'0.75rem', color:'var(--vm-text-muted)', marginBottom:'0.75rem', display:'flex', gap:'0.75rem' }}>
                    <span><i className="bi bi-geo-alt me-1"></i>{job.location}</span>
                    <span><i className="bi bi-clock me-1"></i>{job.type}</span>
                  </div>
                  <div style={{ fontSize:'0.7rem', fontWeight:700, letterSpacing:'0.08em', color:'var(--vm-accent)', marginBottom:'0.5rem' }}>{job.status}</div>
                  <p style={{ fontSize:'0.8rem', color:'var(--vm-text-muted)', flex:1, marginBottom:'0.75rem', lineHeight:1.5 }}>{job.description}</p>
                  <div style={{ fontWeight:700, fontSize:'0.875rem', color:'var(--vm-primary)', marginBottom:'0.75rem' }}>{job.salary}</div>
                  <div style={{ marginBottom:'1rem' }}>{job.skills.map(s=><span key={s} className="vm-chip" style={{ fontSize:'0.7rem' }}>{s}</span>)}</div>
                  <a href={job.url} target="_blank" rel="noopener noreferrer" className="btn-vm-primary" style={{ textDecoration:'none', justifyContent:'center', marginTop:'auto' }}>
                    Apply Now <i className="bi bi-box-arrow-up-right"></i>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!searched && (
        <div style={{ textAlign:'center', padding:'4rem 2rem', color:'var(--vm-text-muted)' }}>
          <i className="bi bi-briefcase" style={{ fontSize:'3rem', display:'block', marginBottom:'1rem', color:'var(--vm-primary-light)' }}></i>
          <h5 className="font-display" style={{ color:'var(--vm-text-muted)' }}>Enter your skills and search for jobs</h5>
          <p style={{ fontSize:'0.875rem' }}>We'll match you with opportunities from Naukri and LinkedIn based on your profile</p>
        </div>
      )}
    </div>
  );
}
