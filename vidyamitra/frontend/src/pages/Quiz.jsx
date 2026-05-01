import React, { useState } from 'react';
import api from '../utils/api';

const TOPICS = ['JavaScript','Python','React','SQL','Machine Learning','Node.js','Docker','AWS'];
const DIFFICULTIES = ['Easy','Medium','Hard'];
const COUNTS = [5, 10, 15];

export default function Quiz() {
  const [config, setConfig] = useState({ topic:'JavaScript', difficulty:'Easy', count:5 });
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const startQuiz = async () => {
    setLoading(true); setError('');
    try {
      const res = await api.post('/quiz/generate', config);
      setQuestions(res.data.questions);
      setAnswers({}); setCurrent(0); setSubmitted(false); setResults(null);
    } catch(e) { setError('Failed to generate quiz. Please try again.'); }
    finally { setLoading(false); }
  };

  const selectAnswer = (qIdx, optIdx) => {
    if (submitted) return;
    setAnswers(p => ({ ...p, [qIdx]: optIdx }));
  };

  const submitQuiz = async () => {
    setLoading(true);
    try {
      const answerArray = questions.map((_,i) => answers[i] ?? -1);
      const res = await api.post('/quiz/submit', { topic:config.topic, difficulty:config.difficulty, questions, userAnswers:answerArray });
      setResults(res.data);
      setSubmitted(true);
    } catch(e) { setError('Failed to submit quiz.'); }
    finally { setLoading(false); }
  };

  const reset = () => { setQuestions([]); setSubmitted(false); setResults(null); setAnswers({}); setCurrent(0); };

  // Config screen
  if (questions.length === 0) return (
    <div className="vm-page vm-fade-in">
      <div style={{ textAlign:'center', marginBottom:'2rem' }}>
        <div style={{ fontSize:'2.5rem', marginBottom:'0.5rem' }}>🧠</div>
        <h2 className="font-display" style={{ color:'var(--vm-primary)' }}>Test Your Knowledge</h2>
        <p style={{ color:'var(--vm-text-muted)' }}>Challenge yourself with our interactive quiz to assess your skills</p>
      </div>
      {error && <div className="vm-alert vm-alert-danger mb-3"><i className="bi bi-exclamation-circle"></i>{error}</div>}
      <div className="vm-card p-4" style={{ maxWidth:520, margin:'0 auto' }}>
        <div className="mb-4">
          <label className="vm-label"><i className="bi bi-journals me-2" style={{ color:'var(--vm-primary)' }}></i>Select Topic/Domain</label>
          <select className="vm-input" value={config.topic} onChange={e=>setConfig(p=>({...p,topic:e.target.value}))}>
            {TOPICS.map(t=><option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="mb-4">
          <label className="vm-label"><i className="bi bi-lightning me-2" style={{ color:'var(--vm-primary)' }}></i>Difficulty Level</label>
          <div className="d-flex gap-2">
            {DIFFICULTIES.map(d => (
              <button key={d} onClick={() => setConfig(p=>({...p,difficulty:d}))} className={config.difficulty===d ? 'btn-vm-primary' : 'btn-vm-ghost'} style={{ flex:1, justifyContent:'center' }}>{d}</button>
            ))}
          </div>
        </div>
        <div className="mb-4">
          <label className="vm-label"><i className="bi bi-hash me-2" style={{ color:'var(--vm-primary)' }}></i>Number of Questions</label>
          <select className="vm-input" value={config.count} onChange={e=>setConfig(p=>({...p,count:+e.target.value}))}>
            {COUNTS.map(c=><option key={c} value={c}>{c} Questions</option>)}
          </select>
        </div>
        <button className="btn-vm-primary" style={{ width:'100%', justifyContent:'center', padding:'0.85rem' }} onClick={startQuiz} disabled={loading}>
          {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Loading…</> : <><i className="bi bi-play-fill"></i> Start Quiz</>}
        </button>
      </div>
    </div>
  );

  // Results screen
  if (submitted && results) return (
    <div className="vm-page vm-fade-in">
      <div className="vm-card p-4 mb-4" style={{ textAlign:'center' }}>
        <h3 className="font-display mb-1">Quiz Complete! 🎉</h3>
        <p style={{ color:'var(--vm-text-muted)' }}>Great effort! Review the topics and try again to improve.</p>
        <div style={{ fontSize:'4rem', fontWeight:800, fontFamily:'var(--font-display)', color: results.score>=60?'var(--vm-primary)':'#ef4444', margin:'1rem 0' }}>{results.score}%</div>
        <div style={{ fontWeight:600, fontSize:'1.1rem' }}>{results.correct} out of {results.total} Correct</div>
        <div style={{ color:'var(--vm-text-muted)', fontSize:'0.875rem' }}>{config.topic} • {config.difficulty} Level</div>
      </div>

      <div className="vm-card p-4 mb-4">
        <h5 className="font-display mb-3"><i className="bi bi-graph-up me-2" style={{ color:'var(--vm-primary)' }}></i>Review Your Answers</h5>
        {results.results.map((r,i) => (
          <div key={i} style={{ border:'1px solid', borderColor:r.isCorrect?'#bbf7d0':'#fecaca', borderRadius:'var(--vm-radius-sm)', padding:'1rem', marginBottom:'0.75rem', background:r.isCorrect?'#f0fdf4':'#fff5f5' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.5rem', fontWeight:600, fontSize:'0.9rem' }}>
              <i className={`bi ${r.isCorrect?'bi-check-circle-fill text-success':'bi-x-circle-fill text-danger'}`}></i>
              Q{i+1}. {r.question}
            </div>
            <div style={{ fontSize:'0.8rem', color:'var(--vm-text-muted)' }}>Your answer: <strong style={{ color:r.isCorrect?'#16a34a':'#dc2626' }}>{r.userAnswer}</strong></div>
            {!r.isCorrect && <div style={{ fontSize:'0.8rem', color:'var(--vm-text-muted)' }}>Correct answer: <strong style={{ color:'#16a34a' }}>{r.correctAnswer}</strong></div>}
            <div style={{ fontSize:'0.75rem', color:'var(--vm-text-muted)', fontStyle:'italic', marginTop:'0.4rem' }}>{r.explanation}</div>
          </div>
        ))}
      </div>

      <div className="d-flex gap-3 justify-content-center">
        <button className="btn-vm-ghost" onClick={reset}><i className="bi bi-arrow-clockwise"></i> Try Again</button>
        <button className="btn-vm-primary" onClick={() => { reset(); }}><i className="bi bi-patch-question"></i> New Quiz</button>
      </div>
    </div>
  );

  // Active quiz
  const q = questions[current];
  const progress = ((current) / questions.length) * 100;

  return (
    <div className="vm-page vm-fade-in">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
        <div style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--vm-text-muted)' }}>Question {current+1} of {questions.length}</div>
        <div style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--vm-primary)' }}>{config.topic} • {config.difficulty}</div>
      </div>
      <div className="vm-progress mb-4"><div className="vm-progress-bar" style={{ width:`${progress}%` }}></div></div>

      <div className="vm-card p-4 mb-4">
        <h5 style={{ fontWeight:600, lineHeight:1.5, marginBottom:'1.5rem' }}>{q.question}</h5>
        {q.options.map((opt, i) => (
          <button key={i} className={`vm-option ${answers[current]===i ? 'selected' : ''}`} onClick={() => selectAnswer(current, i)}>
            <div style={{ width:28, height:28, borderRadius:'50%', border:'2px solid', borderColor:answers[current]===i?'white':'var(--vm-border)', background:answers[current]===i?'rgba(255,255,255,0.3)':'transparent', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.8rem', flexShrink:0 }}>
              {String.fromCharCode(65+i)}
            </div>
            {opt}
          </button>
        ))}
      </div>

      <div className="d-flex justify-content-between">
        <button className="btn-vm-ghost" onClick={() => setCurrent(p=>p-1)} disabled={current===0}><i className="bi bi-arrow-left"></i> Previous</button>
        {current < questions.length-1
          ? <button className="btn-vm-primary" onClick={() => setCurrent(p=>p+1)}>Next <i className="bi bi-arrow-right"></i></button>
          : <button className="btn-vm-primary" onClick={submitQuiz} disabled={loading}>
              {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Submitting…</> : <><i className="bi bi-check2-all"></i> Submit Quiz</>}
            </button>
        }
      </div>
    </div>
  );
}
