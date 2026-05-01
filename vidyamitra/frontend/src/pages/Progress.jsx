import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function Progress() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/progress').then(r => setData(r.data)).catch(()=>{}).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="vm-page" style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh' }}>
      <div className="vm-spinner mb-3"></div>
      <p style={{ color:'var(--vm-text-muted)' }}>Loading your progress…</p>
    </div>
  );

  const stats = data?.stats || {};
  const quizHistory = data?.quizHistory || [];
  const interviewHistory = data?.interviewHistory || [];

  const chartData = quizHistory.slice(0,8).reverse().map(q => ({
    name: new Date(q.completedAt).toLocaleDateString('en-IN',{month:'short',day:'numeric'}),
    Score: q.score,
    topic: q.topic,
  }));

  return (
    <div className="vm-page vm-fade-in">
      <div className="vm-hero mb-4">
        <h2 className="font-display mb-1">Your Learning Progress</h2>
        <p style={{ opacity:0.85, margin:0, fontSize:'0.875rem' }}>Track your growth and achievements across all activities</p>
      </div>

      {/* Summary cards */}
      <div className="row g-3 mb-4">
        {[
          { label:'Quiz Performance', value:`${stats.avgQuizScore||0}%`, sub:`${stats.quizzesPassed||0} out of ${stats.quizzesTaken||0} quizzes passed`, icon:'bi-person-arms-up', color:'#6c47ff' },
          { label:'Quizzes Taken', value:stats.quizzesTaken||0, sub:'Total attempts', icon:'bi-patch-question', color:'#f59e0b' },
          { label:'Interview Score', value:`${stats.avgInterviewScore||0}%`, sub:`${stats.interviewsPassed||0} out of ${stats.interviewsTaken||0} interviews passed`, icon:'bi-mic', color:'#ec4899' },
          { label:'Profile Score', value:`${stats.profileScore||0}%`, sub:'Overall readiness', icon:'bi-graph-up-arrow', color:'#22c55e' },
        ].map((s,i) => (
          <div key={i} className="col-6 col-md-3">
            <div className="vm-card p-3" style={{ borderTop:`3px solid ${s.color}` }}>
              <i className={`bi ${s.icon}`} style={{ fontSize:'1.5rem', color:s.color, display:'block', marginBottom:'0.5rem' }}></i>
              <div style={{ fontSize:'1.6rem', fontWeight:800, fontFamily:'var(--font-display)', color:s.color }}>{s.value}</div>
              <div style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--vm-text-muted)', textTransform:'uppercase', letterSpacing:'0.05em', margin:'0.25rem 0' }}>{s.label}</div>
              <div style={{ fontSize:'0.7rem', color:'var(--vm-text-muted)' }}>{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="vm-card p-4 mb-4">
          <h5 className="font-display mb-3"><i className="bi bi-bar-chart me-2" style={{ color:'var(--vm-primary)' }}></i>Quiz Score Trend</h5>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top:5, right:10, left:0, bottom:5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e4f8" />
              <XAxis dataKey="name" tick={{ fontSize:11, fill:'#6b6585' }} />
              <YAxis tick={{ fontSize:11, fill:'#6b6585' }} domain={[0,100]} />
              <Tooltip contentStyle={{ borderRadius:'10px', border:'1px solid #e0d9f7', fontFamily:'DM Sans' }} formatter={(v, n, p) => [`${v}%`, p.payload.topic]} />
              <Bar dataKey="Score" fill="#6c47ff" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Quiz History Table */}
      <div className="vm-card mb-4" style={{ overflow:'hidden' }}>
        <div style={{ padding:'1rem 1.5rem', borderBottom:'1px solid var(--vm-border)', display:'flex', alignItems:'center', gap:'0.5rem' }}>
          <i className="bi bi-bar-chart-fill" style={{ color:'var(--vm-primary)' }}></i>
          <h6 className="font-display mb-0">Quiz History</h6>
        </div>
        <div style={{ overflowX:'auto' }}>
          {quizHistory.length === 0 ? (
            <div style={{ padding:'2rem', textAlign:'center', color:'var(--vm-text-muted)' }}>
              <i className="bi bi-patch-question" style={{ fontSize:'2rem', display:'block', marginBottom:'0.5rem' }}></i>
              No quiz history yet. Take your first quiz!
            </div>
          ) : (
            <table className="vm-table">
              <thead>
                <tr><th>Date</th><th>Topic</th><th>Difficulty</th><th>Score</th><th>Result</th></tr>
              </thead>
              <tbody>
                {quizHistory.map(q => (
                  <tr key={q._id}>
                    <td style={{ fontSize:'0.8rem' }}>{new Date(q.completedAt).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}</td>
                    <td><span className="vm-chip" style={{ fontSize:'0.75rem' }}>{q.topic}</span></td>
                    <td><span className={`vm-badge ${q.difficulty==='Easy'?'vm-badge-success':q.difficulty==='Medium'?'vm-badge-warning':'vm-badge-danger'}`} style={{ fontSize:'0.7rem' }}>{q.difficulty}</span></td>
                    <td><strong style={{ color:q.score>=60?'#22c55e':'#ef4444' }}>{q.score}%</strong></td>
                    <td>
                      <span style={{ color:q.score>=60?'#22c55e':'#ef4444', fontSize:'0.8rem', fontWeight:600 }}>
                        {q.score>=60?'✅ Passed':'❌ Review'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Interview History */}
      <div className="vm-card" style={{ overflow:'hidden' }}>
        <div style={{ padding:'1rem 1.5rem', borderBottom:'1px solid var(--vm-border)', display:'flex', alignItems:'center', gap:'0.5rem' }}>
          <i className="bi bi-mic-fill" style={{ color:'var(--vm-primary)' }}></i>
          <h6 className="font-display mb-0">Interview Practice History</h6>
        </div>
        {interviewHistory.length === 0 ? (
          <div style={{ padding:'2rem', textAlign:'center', color:'var(--vm-text-muted)' }}>
            <i className="bi bi-mic" style={{ fontSize:'2rem', display:'block', marginBottom:'0.5rem' }}></i>
            No interviews yet. Start your first mock interview!
          </div>
        ) : (
          <div style={{ padding:'1rem 1.5rem' }}>
            {interviewHistory.map(iv => (
              <div key={iv._id} style={{ borderBottom:'1px solid var(--vm-border)', paddingBottom:'1rem', marginBottom:'1rem' }}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <div style={{ fontWeight:700 }}>{iv.jobRole}</div>
                  <div style={{ fontWeight:800, color:iv.overallScore>=60?'#22c55e':'#ef4444' }}>{iv.overallScore||0}%</div>
                </div>
                <div style={{ fontSize:'0.75rem', color:'var(--vm-text-muted)', marginBottom:'0.75rem' }}>
                  {new Date(iv.completedAt).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})} • {iv.rounds?.length||0}/3 rounds
                </div>
                <div className="d-flex gap-2 flex-wrap">
                  {iv.rounds?.map((r,i) => (
                    <span key={i} style={{ background:r.passed?'#dcfce7':'#fee2e2', color:r.passed?'#16a34a':'#dc2626', borderRadius:'var(--vm-radius-sm)', padding:'0.3rem 0.75rem', fontSize:'0.75rem', fontWeight:700, textTransform:'capitalize' }}>
                      {r.roundType} {r.score}% {r.passed?'✅':'❌'}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
