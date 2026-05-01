import React, { useState, useRef, useEffect } from 'react';
import api from '../utils/api';

const ROUNDS = [
  { key:'technical', label:'Technical Round', icon:'bi-pc-display', color:'#6c47ff', questions:5, threshold:60 },
  { key:'managerial', label:'Managerial Round', icon:'bi-bar-chart-line', color:'#f59e0b', questions:4, threshold:60 },
  { key:'hr', label:'HR Round', icon:'bi-people', color:'#22c55e', questions:4, threshold:60 },
];

export default function Interview() {
  const [stage, setStage] = useState('setup'); // setup | active | roundResult | complete
  const [jobRole, setJobRole] = useState('');
  const [mode, setMode] = useState('text');
  const [interviewId, setInterviewId] = useState(null);
  const [currentRoundIdx, setCurrentRoundIdx] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [inputText, setInputText] = useState('');
  const [roundResult, setRoundResult] = useState(null);
  const [allRoundResults, setAllRoundResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const startInterview = async () => {
    if (!jobRole.trim()) return;
    setLoading(true);
    try {
      const res = await api.post('/interview/start', { jobRole, mode });
      setInterviewId(res.data.interviewId);
      setQuestions(res.data.questions);
      setCurrentQ(0); setAnswers([]); setCurrentRoundIdx(0);
      setStage('active');
    } catch(e) { alert('Failed to start interview'); }
    finally { setLoading(false); }
  };

  const sendAnswer = () => {
    if (!inputText.trim()) return;
    const newAnswers = [...answers, inputText.trim()];
    setAnswers(newAnswers);
    setInputText('');
    if (newAnswers.length < questions.length) {
      setCurrentQ(p => p+1);
    } else {
      submitRound(newAnswers);
    }
  };

  const submitRound = async (finalAnswers) => {
    setLoading(true);
    try {
      const res = await api.post('/interview/submit-round', {
        interviewId,
        roundType: ROUNDS[currentRoundIdx].key,
        questions,
        answers: finalAnswers,
        duration: 300
      });
      setRoundResult(res.data);
      setAllRoundResults(p => [...p, { ...res.data, round: ROUNDS[currentRoundIdx] }]);
      setStage('roundResult');
      if (res.data.nextRound && res.data.nextQuestions) {
        setQuestions(res.data.nextQuestions);
        setCurrentQ(0); setAnswers([]);
      }
    } catch(e) { alert('Failed to submit round'); }
    finally { setLoading(false); }
  };

  const proceedToNextRound = () => {
    if (currentRoundIdx < ROUNDS.length - 1) {
      setCurrentRoundIdx(p => p+1);
      setStage('active');
    } else {
      setStage('complete');
    }
  };

  const toggleVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Speech recognition not supported in your browser. Use Chrome for best experience.');
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    } else {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SR();
      recognition.continuous = true; recognition.interimResults = true;
      recognition.onresult = e => {
        const transcript = Array.from(e.results).map(r=>r[0].transcript).join('');
        setInputText(transcript);
      };
      recognition.onend = () => setListening(false);
      recognition.start();
      recognitionRef.current = recognition;
      setListening(true);
    }
  };

  // Setup
  if (stage === 'setup') return (
    <div className="vm-page vm-fade-in">
      <div style={{ textAlign:'center', marginBottom:'2rem' }}>
        <div style={{ fontSize:'2.5rem', marginBottom:'0.5rem' }}>🎤</div>
        <h2 className="font-display" style={{ color:'var(--vm-primary)' }}>Mock Interview</h2>
        <p style={{ color:'var(--vm-text-muted)' }}>Practice interviews across 3 rounds with AI feedback</p>
      </div>
      <div className="vm-card p-4" style={{ maxWidth:560, margin:'0 auto' }}>
        <div className="mb-4">
          <label className="vm-label">What position are you interviewing for?</label>
          <input className="vm-input" value={jobRole} onChange={e=>setJobRole(e.target.value)} placeholder="e.g., Software Engineer, Product Manager" />
        </div>
        <div className="mb-4">
          <label className="vm-label">Interview Mode</label>
          <div className="d-flex gap-2">
            <button onClick={() => setMode('text')} className={mode==='text' ? 'btn-vm-primary' : 'btn-vm-ghost'} style={{ flex:1, justifyContent:'center' }}><i className="bi bi-chat-dots"></i> Text Mode</button>
            <button onClick={() => setMode('voice')} className={mode==='voice' ? 'btn-vm-primary' : 'btn-vm-ghost'} style={{ flex:1, justifyContent:'center' }}><i className="bi bi-mic"></i> Voice Mode</button>
          </div>
        </div>
        <div className="mb-4">
          {ROUNDS.map(r => (
            <div key={r.key} style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.75rem', borderRadius:'var(--vm-radius-sm)', border:'1.5px solid var(--vm-border)', marginBottom:'0.5rem' }}>
              <i className={`bi ${r.icon}`} style={{ color:r.color, fontSize:'1.2rem' }}></i>
              <div>
                <div style={{ fontWeight:600, fontSize:'0.875rem' }}>{r.label}</div>
                <div style={{ fontSize:'0.75rem', color:'var(--vm-text-muted)' }}>{r.questions} questions • {r.threshold}% to pass</div>
              </div>
            </div>
          ))}
        </div>
        <button className="btn-vm-primary" style={{ width:'100%', justifyContent:'center', padding:'0.85rem' }} onClick={startInterview} disabled={loading || !jobRole.trim()}>
          {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Starting…</> : <><i className="bi bi-play-fill"></i> Start {mode === 'text' ? 'Text' : 'Voice'} Interview →</>}
        </button>
      </div>
    </div>
  );

  // Active round
  if (stage === 'active') {
    const round = ROUNDS[currentRoundIdx];
    return (
      <div className="vm-page vm-fade-in">
        <div className="d-flex gap-2 mb-4">
          {ROUNDS.map((r, i) => (
            <div key={r.key} className={`vm-round-tab ${i === currentRoundIdx ? 'active' : allRoundResults[i] ? (allRoundResults[i].passed ? 'done' : 'failed') : ''}`}>
              <i className={`bi ${r.icon} d-block mb-1`}></i>
              <div style={{ fontSize:'0.8rem' }}>{r.label}</div>
              <div style={{ fontSize:'0.7rem', opacity:0.7 }}>{r.questions} questions</div>
              {i === currentRoundIdx && <div style={{ fontSize:'0.65rem', marginTop:'0.3rem', background:'var(--vm-primary)', color:'white', borderRadius:'999px', padding:'0.1rem 0.5rem' }}>IN PROGRESS</div>}
            </div>
          ))}
        </div>

        <div className="vm-card p-4 mb-3">
          <div style={{ fontWeight:700, marginBottom:'0.5rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <i className={`bi ${round.icon}`} style={{ color:round.color }}></i>
            {round.label} ({mode === 'text' ? '💬 Text' : '🎙️ Voice'} Mode)
            <span style={{ marginLeft:'auto', fontSize:'0.8rem', color:'var(--vm-text-muted)' }}>Question {currentQ+1} of {questions.length}</span>
          </div>
          <div style={{ background:'var(--vm-primary-light)', borderRadius:'var(--vm-radius-sm)', padding:'1rem', marginBottom:'1.25rem', fontSize:'0.9rem', color:'var(--vm-primary-dark)', fontWeight:500 }}>
            <span style={{ fontWeight:700 }}>Interviewer: </span>{questions[currentQ]}
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem', minHeight:'140px', padding:'1rem', background:'var(--vm-gray-100)', borderRadius:'var(--vm-radius-sm)', marginBottom:'1rem' }}>
            {answers.map((a, i) => (
              <div key={i}>
                <div style={{ fontSize:'0.75rem', color:'var(--vm-text-muted)', marginBottom:'0.25rem' }}>Q{i+1}: {questions[i]?.slice(0,50)}…</div>
                <div className="vm-bubble vm-bubble-user ms-auto" style={{ maxWidth:'90%' }}>{a}</div>
              </div>
            ))}
          </div>

          {mode === 'voice' ? (
            <div style={{ display:'flex', gap:'0.75rem' }}>
              <button onClick={toggleVoice} className={listening ? 'btn-vm-primary' : 'btn-vm-ghost'} style={{ background:listening?'#ef4444':undefined, borderColor:listening?'#ef4444':undefined }}>
                <i className={`bi ${listening ? 'bi-stop-fill' : 'bi-mic-fill'}`}></i> {listening ? 'Stop Listening' : 'Start Speaking'}
              </button>
              <input className="vm-input" style={{ flex:1 }} value={inputText} onChange={e=>setInputText(e.target.value)} placeholder="Listening... Speak now" readOnly={listening} />
              <button className="btn-vm-primary" onClick={sendAnswer} disabled={!inputText.trim() || loading}><i className="bi bi-send"></i> Send</button>
            </div>
          ) : (
            <div style={{ display:'flex', gap:'0.75rem' }}>
              <textarea className="vm-input" style={{ flex:1, resize:'none', minHeight:'80px' }} value={inputText} onChange={e=>setInputText(e.target.value)} placeholder="Type your response..." onKeyDown={e => { if (e.key==='Enter' && e.ctrlKey) sendAnswer(); }} />
              <button className="btn-vm-primary" onClick={sendAnswer} disabled={!inputText.trim() || loading} style={{ alignSelf:'flex-end' }}>
                {loading ? <span className="spinner-border spinner-border-sm"></span> : <><i className="bi bi-send"></i> Send</>}
              </button>
            </div>
          )}
          <div style={{ fontSize:'0.7rem', color:'var(--vm-text-muted)', marginTop:'0.4rem' }}>Press Ctrl+Enter to send quickly</div>
        </div>
      </div>
    );
  }

  // Round result
  if (stage === 'roundResult' && roundResult) {
    const lastResult = allRoundResults[allRoundResults.length-1];
    return (
      <div className="vm-page vm-fade-in">
        <div className="vm-card p-4 mb-4" style={{ textAlign:'center', background:roundResult.passed?'linear-gradient(135deg,#dcfce7,#bbf7d0)':'linear-gradient(135deg,#fee2e2,#fecaca)', border:'none' }}>
          <div style={{ fontSize:'3rem' }}>{roundResult.passed ? '✅' : '❌'}</div>
          <h4 className="font-display mt-2">{lastResult?.round?.label} {roundResult.passed ? 'Passed!' : 'Not Passed'}</h4>
          <div style={{ fontSize:'3rem', fontWeight:800, fontFamily:'var(--font-display)', color:roundResult.passed?'#16a34a':'#dc2626' }}>{roundResult.roundScore}%</div>
          <p style={{ color:roundResult.passed?'#065f46':'#991b1b', fontSize:'0.875rem' }}>{roundResult.feedback}</p>
        </div>

        <div className="vm-card p-4 mb-4">
          <h6 className="font-display mb-3">Detailed Feedback</h6>
          {roundResult.evaluations?.map((ev, i) => (
            <div key={i} style={{ padding:'0.75rem', borderRadius:'var(--vm-radius-sm)', background:'var(--vm-gray-100)', marginBottom:'0.5rem' }}>
              <div style={{ fontWeight:600, fontSize:'0.8rem', marginBottom:'0.25rem' }}>Q{i+1}: Score {ev.score}%</div>
              <div style={{ fontSize:'0.75rem', color:'var(--vm-text-muted)' }}>{ev.feedback}</div>
            </div>
          ))}
        </div>

        {currentRoundIdx < ROUNDS.length - 1 ? (
          <div style={{ textAlign:'center' }}>
            <button className="btn-vm-primary" onClick={proceedToNextRound}><i className="bi bi-arrow-right-circle"></i> Proceed to {ROUNDS[currentRoundIdx+1]?.label}</button>
          </div>
        ) : (
          <div style={{ textAlign:'center' }}>
            <button className="btn-vm-primary" onClick={() => setStage('complete')}><i className="bi bi-flag-fill"></i> View Final Results</button>
          </div>
        )}
      </div>
    );
  }

  // Complete
  if (stage === 'complete') {
    const overallScore = allRoundResults.length > 0 ? Math.round(allRoundResults.reduce((s,r)=>s+r.roundScore,0)/allRoundResults.length) : 0;
    return (
      <div className="vm-page vm-fade-in">
        <div className="vm-hero mb-4">
          <h2 className="font-display mb-1">Interview Complete! 🎉</h2>
          <p style={{ opacity:0.85, margin:0 }}>Role: {jobRole}</p>
        </div>
        <div className="vm-card p-4 mb-4" style={{ textAlign:'center' }}>
          <div style={{ fontSize:'4rem', fontWeight:800, fontFamily:'var(--font-display)', color:'var(--vm-primary)' }}>{overallScore}%</div>
          <div style={{ fontWeight:600 }}>Overall Interview Score</div>
        </div>
        <div className="row g-3 mb-4">
          {allRoundResults.map((r, i) => (
            <div key={i} className="col-md-4">
              <div className="vm-card p-3" style={{ textAlign:'center', borderColor:r.passed?'#22c55e':'#ef4444' }}>
                <i className={`bi ${ROUNDS[i]?.icon}`} style={{ fontSize:'1.5rem', color:ROUNDS[i]?.color, display:'block', marginBottom:'0.5rem' }}></i>
                <div style={{ fontWeight:700, marginBottom:'0.25rem' }}>{ROUNDS[i]?.label}</div>
                <div style={{ fontSize:'1.5rem', fontWeight:800, color:r.passed?'#22c55e':'#ef4444' }}>{r.roundScore}%</div>
                <span className={`vm-badge ${r.passed?'vm-badge-success':'vm-badge-danger'}`}>{r.passed?'Passed':'Failed'}</span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign:'center' }}>
          <button className="btn-vm-primary" onClick={() => { setStage('setup'); setAllRoundResults([]); setCurrentRoundIdx(0); }}><i className="bi bi-arrow-clockwise"></i> Try Again</button>
        </div>
      </div>
    );
  }

  return null;
}
