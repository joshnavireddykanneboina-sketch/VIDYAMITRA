import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const STEPS = ['Personal Info','Education','Experience','Projects','Skills','Generate'];

function ResumeBuilder({ onBuilt }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    personalInfo:{ firstName:'', lastName:'', email:'', phone:'', location:'', summary:'' },
    education:[{ degree:'', institution:'', year:'', gpa:'' }],
    experience:[{ jobTitle:'', company:'', duration:'', description:'' }],
    projects:[{ title:'', description:'', technologies:'', link:'' }],
    skills:['']
  });
  const [loading, setLoading] = useState(false);

  const update = (section, value) => setForm(p => ({ ...p, [section]: value }));
  const updatePerson = (field, val) => setForm(p => ({ ...p, personalInfo:{ ...p.personalInfo, [field]:val } }));
  const addRow = (section, template) => setForm(p => ({ ...p, [section]:[...p[section], template] }));
  const updateRow = (section, idx, field, val) => setForm(p => ({ ...p, [section]:p[section].map((r,i) => i===idx ? {...r,[field]:val}:r) }));

  const submit = async () => {
    setLoading(true);
    try {
      const res = await api.post('/resume/build', form);
      onBuilt(res.data);
    } catch(e) { alert('Error building resume'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      {/* Steps */}
      <div className="vm-steps mb-4">
        {STEPS.map((s,i) => (
          <div key={i} className={`vm-step ${i < step ? 'done' : i === step ? 'active' : ''}`}>
            <div className="vm-step-circle">{i < step ? <i className="bi bi-check2"></i> : i+1}</div>
            <div className="vm-step-label">{s}</div>
          </div>
        ))}
      </div>

      <div className="vm-card p-4">
        {step === 0 && (
          <div>
            <h5 className="font-display mb-4"><i className="bi bi-person me-2" style={{ color:'var(--vm-primary)' }}></i>Personal Information</h5>
            <div className="row g-3">
              {[['firstName','First Name','John'],['lastName','Last Name','Doe']].map(([f,l,p]) => (
                <div key={f} className="col-6"><label className="vm-label">{l}</label><input className="vm-input" value={form.personalInfo[f]} onChange={e=>updatePerson(f,e.target.value)} placeholder={p}/></div>
              ))}
              {[['email','Email','john@example.com'],['phone','Phone','+1 555 123-4567']].map(([f,l,p]) => (
                <div key={f} className="col-6"><label className="vm-label">{l}</label><input className="vm-input" value={form.personalInfo[f]} onChange={e=>updatePerson(f,e.target.value)} placeholder={p}/></div>
              ))}
              <div className="col-12"><label className="vm-label">Location</label><input className="vm-input" value={form.personalInfo.location} onChange={e=>updatePerson('location',e.target.value)} placeholder="City, State, Country"/></div>
              <div className="col-12"><label className="vm-label">Professional Summary</label><textarea className="vm-input" rows={3} value={form.personalInfo.summary} onChange={e=>updatePerson('summary',e.target.value)} placeholder="Brief description of your professional background..."/></div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <h5 className="font-display mb-4"><i className="bi bi-mortarboard me-2" style={{ color:'var(--vm-primary)' }}></i>Education</h5>
            {form.education.map((e, i) => (
              <div key={i} className="vm-card-flat p-3 mb-3">
                <div className="row g-3">
                  {[['degree','Degree','Bachelor of Science in Computer Science'],['institution','Institution','University Name'],['year','Year','2020-2024'],['gpa','GPA (Optional)','3.8/4.0']].map(([f,l,p]) => (
                    <div key={f} className="col-6"><label className="vm-label">{l}</label><input className="vm-input" value={e[f]} onChange={ev=>updateRow('education',i,f,ev.target.value)} placeholder={p}/></div>
                  ))}
                </div>
              </div>
            ))}
            <button className="btn-vm-outline" onClick={() => addRow('education',{degree:'',institution:'',year:'',gpa:''})}>+ Add Another Education</button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h5 className="font-display mb-4"><i className="bi bi-briefcase me-2" style={{ color:'var(--vm-primary)' }}></i>Work Experience</h5>
            {form.experience.map((e, i) => (
              <div key={i} className="vm-card-flat p-3 mb-3">
                <div className="row g-3">
                  {[['jobTitle','Job Title','Software Developer'],['company','Company','Tech Company Inc.']].map(([f,l,p]) => (
                    <div key={f} className="col-6"><label className="vm-label">{l}</label><input className="vm-input" value={e[f]} onChange={ev=>updateRow('experience',i,f,ev.target.value)} placeholder={p}/></div>
                  ))}
                  <div className="col-12"><label className="vm-label">Duration</label><input className="vm-input" value={e.duration} onChange={ev=>updateRow('experience',i,'duration',ev.target.value)} placeholder="Jan 2022 - Present"/></div>
                  <div className="col-12"><label className="vm-label">Description</label><textarea className="vm-input" rows={3} value={e.description} onChange={ev=>updateRow('experience',i,'description',ev.target.value)} placeholder="Describe your responsibilities and achievements..."/></div>
                </div>
              </div>
            ))}
            <button className="btn-vm-outline" onClick={() => addRow('experience',{jobTitle:'',company:'',duration:'',description:''})}>+ Add Another Experience</button>
          </div>
        )}

        {step === 3 && (
          <div>
            <h5 className="font-display mb-4"><i className="bi bi-code-slash me-2" style={{ color:'var(--vm-primary)' }}></i>Projects</h5>
            {form.projects.map((p, i) => (
              <div key={i} className="vm-card-flat p-3 mb-3">
                <div className="row g-3">
                  <div className="col-12"><label className="vm-label">Project Title</label><input className="vm-input" value={p.title} onChange={e=>updateRow('projects',i,'title',e.target.value)} placeholder="E-commerce Website"/></div>
                  <div className="col-12"><label className="vm-label">Description</label><textarea className="vm-input" rows={2} value={p.description} onChange={e=>updateRow('projects',i,'description',e.target.value)} placeholder="Describe what the project does and your role..."/></div>
                  <div className="col-6"><label className="vm-label">Technologies Used</label><input className="vm-input" value={p.technologies} onChange={e=>updateRow('projects',i,'technologies',e.target.value)} placeholder="React, Node.js, MongoDB"/></div>
                  <div className="col-6"><label className="vm-label">Project Link (Optional)</label><input className="vm-input" value={p.link} onChange={e=>updateRow('projects',i,'link',e.target.value)} placeholder="https://github.com/..."/></div>
                </div>
              </div>
            ))}
            <button className="btn-vm-outline" onClick={() => addRow('projects',{title:'',description:'',technologies:'',link:''})}>+ Add Another Project</button>
          </div>
        )}

        {step === 4 && (
          <div>
            <h5 className="font-display mb-4"><i className="bi bi-tools me-2" style={{ color:'var(--vm-primary)' }}></i>Skills</h5>
            {form.skills.map((s, i) => (
              <div key={i} className="d-flex gap-2 mb-2">
                <input className="vm-input" value={s} onChange={e=>{ const arr=[...form.skills]; arr[i]=e.target.value; update('skills',arr); }} placeholder="e.g., JavaScript, React, Python"/>
                {form.skills.length > 1 && <button className="btn-vm-ghost" onClick={()=>{ const arr=form.skills.filter((_,j)=>j!==i); update('skills',arr); }}><i className="bi bi-trash"></i></button>}
              </div>
            ))}
            <button className="btn-vm-outline" onClick={() => update('skills', [...form.skills,''])}>+ Add Another Skill</button>
          </div>
        )}

        {step === 5 && (
          <div style={{ textAlign:'center', padding:'2rem 0' }}>
            <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🎉</div>
            <h4 className="font-display mb-2">Your Resume is Ready!</h4>
            <p style={{ color:'var(--vm-text-muted)', marginBottom:'2rem' }}>Review your details and generate your professional resume.</p>
            <div className="row g-3 justify-content-center mb-3">
              {[['bi-check-circle-fill','ATS-Optimized','Formatted to pass Applicant Tracking Systems'],['bi-palette','Professional Design','Industry-standard template'],['bi-download','Instant Download','Get your formatted resume']].map(([ic,t,d],i)=>(
                <div key={i} className="col-4">
                  <i className={`bi ${ic}`} style={{ fontSize:'1.5rem', color:'var(--vm-primary)', display:'block', marginBottom:'0.4rem' }}></i>
                  <div style={{ fontWeight:700, fontSize:'0.85rem' }}>{t}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--vm-text-muted)' }}>{d}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="d-flex justify-content-between mt-4">
          <button className="btn-vm-ghost" onClick={() => setStep(p=>p-1)} disabled={step===0}><i className="bi bi-arrow-left"></i> Previous</button>
          {step < STEPS.length-1
            ? <button className="btn-vm-primary" onClick={() => setStep(p=>p+1)}>Next <i className="bi bi-arrow-right"></i></button>
            : <button className="btn-vm-primary" onClick={submit} disabled={loading}>
                {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Generating…</> : <><i className="bi bi-download"></i> Generate Resume</>}
              </button>
          }
        </div>
      </div>
    </div>
  );
}

export default function Resume() {
  const navigate = useNavigate();
  const [mode, setMode] = useState(null); // null | 'upload' | 'build'
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const handleFile = async e => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true); setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/resume/parse', fd, { headers:{ 'Content-Type':'multipart/form-data' } });
      setResult(res.data.resume);
    } catch(err) {
      setError(err.response?.data?.message || 'Failed to parse resume');
    } finally { setUploading(false); }
  };

  if (result) return (
    <div className="vm-page vm-fade-in">
      <div style={{ textAlign:'center', marginBottom:'2rem' }}>
        <div style={{ fontSize:'3rem' }}>✨</div>
        <h2 className="font-display" style={{ color:'var(--vm-primary)' }}>Resume Analysis Complete!</h2>
        <p style={{ color:'var(--vm-text-muted)' }}>Here's what we discovered about your professional profile</p>
      </div>

      <div className="vm-card p-4 mb-4" style={{ textAlign:'center' }}>
        <div style={{ fontSize:'0.875rem', color:'var(--vm-text-muted)', marginBottom:'0.5rem', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.4rem' }}><i className="bi bi-graph-up-arrow" style={{ color:'var(--vm-primary)' }}></i>Overall Profile Score</div>
        <div className="vm-stat-value" style={{ fontSize:'3.5rem' }}>{result.profileScore}%</div>
        <div style={{ color:'var(--vm-text-muted)', fontSize:'0.875rem' }}>{result.profileScore >= 80 ? 'Excellent profile!' : result.profileScore >= 60 ? 'Good profile!' : 'Needs improvement'}</div>
        <div className="vm-progress mt-3" style={{ height:'12px' }}><div className="vm-progress-bar" style={{ width:`${result.profileScore}%` }}></div></div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="vm-card p-4 h-100">
            <h6 className="font-display mb-3"><i className="bi bi-person me-2" style={{ color:'var(--vm-primary)' }}></i>Personal Information</h6>
            <div style={{ fontSize:'0.875rem' }}>
              {[['Name', result.name || result.parsedData?.name],['Email', result.email || result.parsedData?.email || 'Not found'],['Phone', result.phone || result.parsedData?.phone || 'Not detected']].map(([l,v]) => (
                <div key={l} style={{ marginBottom:'0.5rem' }}><strong>{l}:</strong> <span style={{ color:'var(--vm-text-muted)' }}>{v || 'N/A'}</span></div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="vm-card p-4 h-100">
            <h6 className="font-display mb-3"><i className="bi bi-code-slash me-2" style={{ color:'var(--vm-primary)' }}></i>Identified Skills</h6>
            <div>{(result.skills || result.parsedData?.skills || []).map(s => <span key={s} className="vm-chip">{s}</span>)}</div>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="vm-card p-4 h-100">
            <h6 className="font-display mb-3"><i className="bi bi-check-circle text-success me-2"></i>Key Strengths</h6>
            {(result.strengths||[]).map((s,i) => <div key={i} style={{ display:'flex',alignItems:'center',gap:'0.5rem',marginBottom:'0.5rem',fontSize:'0.875rem' }}><i className="bi bi-check2 text-success"></i>{s}</div>)}
          </div>
        </div>
        <div className="col-md-6">
          <div className="vm-card p-4 h-100">
            <h6 className="font-display mb-3"><i className="bi bi-lightbulb" style={{ color:'#f59e0b' }}></i> Recommendations</h6>
            {(result.recommendations||[]).map((r,i) => <div key={i} style={{ display:'flex',alignItems:'flex-start',gap:'0.5rem',marginBottom:'0.5rem',fontSize:'0.875rem' }}><i className="bi bi-arrow-right-circle" style={{ color:'#f59e0b', flexShrink:0, marginTop:'1px' }}></i>{r}</div>)}
          </div>
        </div>
      </div>

      <div style={{ textAlign:'center' }}>
        <button className="btn-vm-primary" onClick={() => navigate('/evaluate')}>Continue to Domain Selection <i className="bi bi-arrow-right"></i></button>
      </div>
    </div>
  );

  if (mode === 'build') return (
    <div className="vm-page vm-fade-in">
      <div className="d-flex align-items-center gap-3 mb-4">
        <button className="btn-vm-ghost" onClick={() => setMode(null)}><i className="bi bi-arrow-left"></i></button>
        <div>
          <h3 className="font-display mb-0" style={{ color:'var(--vm-primary)' }}>Resume Builder</h3>
          <p className="mb-0" style={{ color:'var(--vm-text-muted)', fontSize:'0.875rem' }}>Build your professional resume step by step</p>
        </div>
      </div>
      <ResumeBuilder onBuilt={data => { setResult(data.resume); setMode(null); }} />
    </div>
  );

  return (
    <div className="vm-page vm-fade-in">
      <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
        <div style={{ fontSize:'3rem', marginBottom:'0.5rem' }}>📄</div>
        <h2 className="font-display" style={{ color:'var(--vm-primary)' }}>Let's Start Your Career Journey!</h2>
        <p style={{ color:'var(--vm-text-muted)' }}>To provide you with the best career guidance, we need to understand your current profile.</p>
        <p style={{ fontWeight:600, color:'var(--vm-text)', marginTop:'1rem' }}>Do you have an existing resume?</p>
      </div>

      <div className="row g-3 justify-content-center mb-4">
        {[
          { label:'Yes, I have one', desc:'Upload your existing resume for analysis', icon:'bi-check-circle', color:'var(--vm-primary)', action:()=>setMode('upload') },
          { label:'No, I need help', desc:"Let our AI help you build a professional resume", icon:'bi-x-circle', color:'var(--vm-text-muted)', action:()=>setMode('build') },
        ].map((o,i)=>(
          <div key={i} className="col-md-4">
            <div onClick={o.action} className="vm-card p-4" style={{ textAlign:'center', cursor:'pointer', transition:'all 0.2s' }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor=o.color; e.currentTarget.style.transform='translateY(-3px)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--vm-border)'; e.currentTarget.style.transform='none'; }}>
              <i className={`bi ${o.icon}`} style={{ fontSize:'2.5rem', color:o.color, display:'block', marginBottom:'0.75rem' }}></i>
              <div style={{ fontWeight:700, marginBottom:'0.25rem' }}>{o.label}</div>
              <div style={{ fontSize:'0.8rem', color:'var(--vm-text-muted)' }}>{o.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {mode === 'upload' && (
        <div className="vm-card p-4 vm-fade-in" style={{ maxWidth:560, margin:'0 auto' }}>
          <h5 className="font-display mb-2" style={{ textAlign:'center' }}><i className="bi bi-cloud-upload me-2" style={{ color:'var(--vm-primary)' }}></i>Upload Your Resume</h5>
          <p style={{ textAlign:'center', color:'var(--vm-text-muted)', fontSize:'0.875rem', marginBottom:'1.5rem' }}>Upload your existing resume and let our AI analyze your skills</p>
          {error && <div className="vm-alert vm-alert-danger mb-3"><i className="bi bi-exclamation-circle"></i>{error}</div>}
          <div onClick={() => fileRef.current.click()} style={{ border:'2px dashed var(--vm-border)', borderRadius:'var(--vm-radius)', padding:'2.5rem', textAlign:'center', cursor:'pointer', transition:'all 0.2s', background:'var(--vm-gray-100)' }}
            onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--vm-primary)'; e.currentTarget.style.background='var(--vm-primary-light)'; }}
            onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--vm-border)'; e.currentTarget.style.background='var(--vm-gray-100)'; }}>
            {uploading ? <div className="vm-spinner mx-auto mb-2"></div> : <><i className="bi bi-cloud-arrow-up" style={{ fontSize:'2.5rem', color:'var(--vm-primary)', display:'block', marginBottom:'0.75rem' }}></i></>}
            <div style={{ fontWeight:600, marginBottom:'0.25rem' }}>Drag & drop your resume here</div>
            <div style={{ color:'var(--vm-text-muted)', fontSize:'0.8rem' }}>or click to browse files</div>
            <div style={{ color:'var(--vm-text-muted)', fontSize:'0.75rem', marginTop:'0.5rem' }}>Supported: PDF, DOC, DOCX (Max 5MB)</div>
          </div>
          <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" style={{ display:'none' }} onChange={handleFile} />
          <div className="d-flex justify-content-between mt-3">
            <button className="btn-vm-ghost" onClick={() => setMode(null)}><i className="bi bi-arrow-left"></i> Back</button>
            <button className="btn-vm-primary" onClick={() => fileRef.current.click()} disabled={uploading}>
              {uploading ? <><span className="spinner-border spinner-border-sm me-2"></span>Analyzing…</> : <><i className="bi bi-cpu"></i> Analyze Resume</>}
            </button>
          </div>
          <div style={{ background:'var(--vm-gray-100)', borderRadius:'var(--vm-radius-sm)', padding:'0.75rem', marginTop:'1rem', fontSize:'0.75rem', color:'var(--vm-text-muted)', display:'flex', alignItems:'flex-start', gap:'0.5rem' }}>
            <i className="bi bi-shield-check" style={{ color:'var(--vm-success)', flexShrink:0 }}></i>
            Your resume is processed securely and used only for analysis. Your data is never shared with third parties.
          </div>
        </div>
      )}
    </div>
  );
}
