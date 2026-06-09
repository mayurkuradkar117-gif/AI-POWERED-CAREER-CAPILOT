import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  FileText, 
  GitFork, 
  CheckCircle, 
  ChevronRight, 
  ArrowRight,
  TrendingUp,
  BrainCircuit
} from 'lucide-react';
import { API_URL } from '../App';

function Dashboard({ token, user, setCurrentPage }) {
  const [profile, setProfile] = useState(null);
  const [latestResume, setLatestResume] = useState(null);
  const [latestRoadmap, setLatestRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch Profile
        const profileRes = await fetch(`${API_URL}/profile`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const profileData = await profileRes.json();
        setProfile(profileData);

        // Fetch Resumes
        const resumeRes = await fetch(`${API_URL}/resume`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const resumeData = await resumeRes.json();
        if (resumeData && resumeData.length > 0) {
          setLatestResume(resumeData[0]); // Sorted desc, so first is latest
        }

        // Fetch Roadmaps
        const roadmapRes = await fetch(`${API_URL}/roadmap`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const roadmapData = await roadmapRes.json();
        if (roadmapData && roadmapData.length > 0) {
          setLatestRoadmap(roadmapData[0]);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [token]);

  // Calculate roadmap completion percentage
  const getRoadmapProgress = (roadmap) => {
    if (!roadmap || !roadmap.topics) return 0;
    let totalTasks = 0;
    let completedTasks = 0;
    roadmap.topics.forEach(topic => {
      if (topic.tasks) {
        topic.tasks.forEach(task => {
          totalTasks++;
          if (task.completed) completedTasks++;
        });
      }
    });
    return totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  };

  const roadmapProgress = getRoadmapProgress(latestRoadmap);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid rgba(255,255,255,0.1)',
            borderTopColor: 'var(--primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem auto'
          }}></div>
          <span style={{ color: 'var(--text-muted)' }}>Loading Career Insights...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '2.5rem 2rem', marginBottom: '2.5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(124, 58, 237, 0.15)', color: 'var(--primary)', padding: '0.35rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <BrainCircuit size={14} /> Career Copilot Active
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'var(--font-title)' }}>
            Welcome to Your Hub, <span className="text-gradient-primary">{profile?.name || user.email.split('@')[0]}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '650px' }}>
            Identify target skill gaps, optimize your resume keywords, map out step-by-step learning schedules, and practice real coding interviews.
          </p>
        </div>
        <div style={{ position: 'absolute', right: '-10%', top: '-20%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(var(--primary) 0%, transparent 70%)', opacity: 0.1, pointerEvents: 'none' }}></div>
      </div>

      {/* Grid: Statistics */}
      <div className="grid-2" style={{ marginBottom: '2.5rem' }}>
        {/* Card 1: Resume ATS Scanner */}
        <div className="glass-panel glass-panel-hover" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem', fontFamily: 'var(--font-title)' }}>Latest ATS Score</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Resume scanner and optimization keyword match</p>
            </div>
            <div style={{
              width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(124, 58, 237, 0.1)', border: '1px solid rgba(124, 58, 237, 0.2)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', color: 'var(--primary)'
            }}>
              <FileText size={20} />
            </div>
          </div>

          {latestResume ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              {/* Circular Gauge */}
              <div style={{ position: 'relative', width: '90px', height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
                  <circle cx="45" cy="45" r="38" stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="transparent" />
                  <circle 
                    cx="45" 
                    cy="45" 
                    r="38" 
                    stroke="var(--secondary)" 
                    strokeWidth="6" 
                    fill="transparent" 
                    strokeDasharray={2 * Math.PI * 38}
                    strokeDashoffset={2 * Math.PI * 38 * (1 - latestResume.atsScore / 100)}
                    strokeLinecap="round"
                  />
                </svg>
                <div style={{ position: 'absolute', fontFamily: 'var(--font-title)', fontWeight: '800', fontSize: '1.4rem' }}>
                  {latestResume.atsScore}%
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.25rem', wordBreak: 'break-all' }}>
                  {latestResume.fileName}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span>Strength: {latestResume.analysis.strength.slice(0, 80)}...</span>
                  <span style={{ color: 'var(--secondary)', fontWeight: '600' }}>{latestResume.analysis.missingKeywords.length} missing keywords identified</span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem 0', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>No resumes scanned yet. Load your PDF to audit compatibility.</p>
              <button onClick={() => setCurrentPage('resume')} className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
                Scan Resume Now
              </button>
            </div>
          )}
        </div>

        {/* Card 2: Roadmap Progress */}
        <div className="glass-panel glass-panel-hover" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem', fontFamily: 'var(--font-title)' }}>Roadmap Goals</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Skill track progress indicator</p>
            </div>
            <div style={{
              width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(6, 182, 212, 0.1)', border: '1px solid rgba(6, 182, 212, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary)'
            }}>
              <GitFork size={20} />
            </div>
          </div>

          {latestRoadmap ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                <span style={{ fontWeight: '600' }}>{latestRoadmap.targetRole} Path</span>
                <span style={{ color: 'var(--secondary)', fontWeight: '700' }}>{roadmapProgress}% Done</span>
              </div>
              
              {/* Progress Bar */}
              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', marginBottom: '1rem' }}>
                <div style={{ width: `${roadmapProgress}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '4px', transition: 'width 0.6s ease' }}></div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {latestRoadmap.topics.slice(0, 3).map((topic, i) => {
                  const doneTasks = topic.tasks.filter(t => t.completed).length;
                  const total = topic.tasks.length;
                  return (
                    <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', borderRadius: '8px', padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}>
                      <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{topic.title}</div>
                      <div style={{ color: 'var(--text-muted)' }}>{doneTasks}/{total} milestones</div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem 0', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>Map out your learning schedule for any role with AI.</p>
              <button onClick={() => setCurrentPage('roadmap')} className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
                Generate Roadmap
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Profile & advisory quick shortcuts */}
      <h3 style={{ fontSize: '1.4rem', marginBottom: '1.25rem', fontFamily: 'var(--font-title)' }}>Quick Actions</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
        {/* profile shortcut */}
        <div className="glass-panel glass-panel-hover" style={{ padding: '1.5rem', cursor: 'pointer' }} onClick={() => setCurrentPage('profile')}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', marginBottom: '0.5rem', fontFamily: 'var(--font-title)' }}>
            Career Profile <ArrowRight size={16} style={{ color: 'var(--primary)' }} />
          </h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4' }}>
            List your background details, write bios, and maintain your skills index database.
          </p>
        </div>

        {/* coach shortcut */}
        <div className="glass-panel glass-panel-hover" style={{ padding: '1.5rem', cursor: 'pointer' }} onClick={() => setCurrentPage('tools')}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', marginBottom: '0.5rem', fontFamily: 'var(--font-title)' }}>
            Advisory & Interview <ArrowRight size={16} style={{ color: 'var(--secondary)' }} />
          </h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4' }}>
            Mock technical developer coding interviews, draft high-yield cover letters, and chat with your AI coach.
          </p>
        </div>

        {/* resume shortcut */}
        <div className="glass-panel glass-panel-hover" style={{ padding: '1.5rem', cursor: 'pointer' }} onClick={() => setCurrentPage('resume')}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem', marginBottom: '0.5rem', fontFamily: 'var(--font-title)' }}>
            Optimize Resume <ArrowRight size={16} style={{ color: 'var(--accent)' }} />
          </h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4' }}>
            Instantly upload word/pdf resumes, check ATS score percentages, and view missing keyword matches.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
