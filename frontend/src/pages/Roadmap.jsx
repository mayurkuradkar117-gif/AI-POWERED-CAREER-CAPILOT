import React, { useState, useEffect } from 'react';
import { GitFork, Sparkles, Check, CheckSquare, Square, Calendar, Plus, Compass } from 'lucide-react';
import { API_URL } from '../App';

function Roadmap({ token, user }) {
  const [roadmaps, setRoadmaps] = useState([]);
  const [activeRoadmap, setActiveRoadmap] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchRoadmaps = async () => {
    try {
      const response = await fetch(`${API_URL}/roadmap`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setRoadmaps(data);
      if (data && data.length > 0) {
        setActiveRoadmap(data[0]); // Default to latest
      }
    } catch (err) {
      console.error('Error fetching roadmaps:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmaps();
  }, [token]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!targetRole) return;

    setGenerating(true);
    try {
      const response = await fetch(`${API_URL}/roadmap/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ targetRole })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Generation failed');
      }

      setTargetRole('');
      await fetchRoadmaps();
    } catch (err) {
      console.error(err);
      alert('Error generating roadmap. Try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleTask = async (topicId, taskId) => {
    if (!activeRoadmap) return;

    // Optimistic UI update
    const updated = { ...activeRoadmap };
    let targetTask = null;
    
    updated.topics.forEach(topic => {
      if (topic._id === topicId) {
        topic.tasks.forEach(task => {
          if (task._id === taskId) {
            task.completed = !task.completed;
            targetTask = task;
          }
        });
      }
    });

    setActiveRoadmap(updated);

    try {
      const response = await fetch(`${API_URL}/roadmap/task/${activeRoadmap._id}/${topicId}/${taskId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error('Failed to update task state');
      }
      
      // Sync state with server response to be sure
      setActiveRoadmap(data);
      
      // Update roadmaps array
      setRoadmaps(roadmaps.map(rm => rm._id === data._id ? data : rm));
    } catch (err) {
      console.error(err);
      // Rollback UI update on failure
      if (targetTask) targetTask.completed = !targetTask.completed;
      setActiveRoadmap({ ...activeRoadmap });
    }
  };

  // Helper: completion statistics
  const getStats = (roadmap) => {
    if (!roadmap) return { completed: 0, total: 0, percentage: 0 };
    let total = 0;
    let completed = 0;
    
    roadmap.topics.forEach(topic => {
      if (topic.tasks) {
        topic.tasks.forEach(task => {
          total++;
          if (task.completed) completed++;
        });
      }
    });

    return {
      completed,
      total,
      percentage: total === 0 ? 0 : Math.round((completed / total) * 100)
    };
  };

  const stats = getStats(activeRoadmap);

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
          <span style={{ color: 'var(--text-muted)' }}>Loading Learning Paths...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem', fontFamily: 'var(--font-title)' }}>Interactive Roadmap</h1>
          <p style={{ color: 'var(--text-muted)' }}>Generate customized timeline tracks and check off learning milestones.</p>
        </div>

        {/* Generate Form */}
        <form onSubmit={handleGenerate} style={{ display: 'flex', gap: '0.75rem', maxWidth: '450px', width: '100%' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Target Role (e.g. AI Engineer)"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            required
            disabled={generating}
            style={{ width: '100%' }}
          />
          <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }} disabled={generating}>
            {generating ? 'Mapping...' : 'Generate Path'}
          </button>
        </form>
      </div>

      <div className="grid-2">
        {/* Left Column - Active roadmaps listing */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Card: History list */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', fontFamily: 'var(--font-title)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Compass size={18} style={{ color: 'var(--primary)' }} /> Available Paths
            </h3>

            {roadmaps.length === 0 ? (
              <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', textAlign: 'center', padding: '1rem 0' }}>
                No career paths generated yet. Type a target role above to begin.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto' }}>
                {roadmaps.map((rm) => {
                  const rmStats = getStats(rm);
                  return (
                    <div 
                      key={rm._id}
                      className="glass-panel"
                      onClick={() => setActiveRoadmap(rm)}
                      style={{
                        padding: '1rem',
                        cursor: 'pointer',
                        background: activeRoadmap?._id === rm._id ? 'rgba(124,58,237,0.08)' : 'rgba(255,255,255,0.02)',
                        borderColor: activeRoadmap?._id === rm._id ? 'var(--primary)' : 'var(--border-glass)',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <h4 style={{ fontSize: '1rem', fontWeight: '700', fontFamily: 'var(--font-title)' }}>
                          {rm.targetRole}
                        </h4>
                        <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--secondary)' }}>
                          {rmStats.percentage}%
                        </span>
                      </div>
                      
                      {/* Bar indicator */}
                      <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden', marginBottom: '0.5rem' }}>
                        <div style={{ width: `${rmStats.percentage}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)' }}></div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                        <span>{rmStats.completed}/{rmStats.total} milestones</span>
                        <span>{new Date(rm.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Selected roadmap view */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {activeRoadmap ? (
            <div className="glass-panel fade-in" style={{ padding: '2rem', height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-title)' }}>{activeRoadmap.targetRole} Roadmap</h2>
                  <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                    Created {new Date(activeRoadmap.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                  <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--secondary)', fontFamily: 'var(--font-title)' }}>
                    {stats.percentage}%
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    {stats.completed} of {stats.total} complete
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden', marginBottom: '2rem' }}>
                <div style={{ width: `${stats.percentage}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', transition: 'width 0.4s ease' }}></div>
              </div>

              {/* Timeline list */}
              <div className="roadmap-timeline">
                {activeRoadmap.topics.map((topic, tIdx) => {
                  const completedCount = topic.tasks.filter(t => t.completed).length;
                  const topicCompleted = completedCount === topic.tasks.length && topic.tasks.length > 0;
                  
                  return (
                    <div key={topic._id} className={`roadmap-node ${topicCompleted ? 'completed' : ''}`}>
                      <div className="glass-panel" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <h3 style={{ fontSize: '1.1rem', fontFamily: 'var(--font-title)' }}>
                            Phase {topic.order}: {topic.title}
                          </h3>
                          <span className={`pill-badge ${topicCompleted ? 'pill-badge-secondary' : 'pill-badge-primary'}`} style={{ fontSize: '0.7rem' }}>
                            {completedCount}/{topic.tasks.length} Done
                          </span>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem', lineHeight: '1.4' }}>
                          {topic.description}
                        </p>

                        {/* Task List */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          {topic.tasks.map((task) => (
                            <div 
                              key={task._id}
                              className="task-item"
                              onClick={() => handleToggleTask(topic._id, task._id)}
                            >
                              <input
                                type="checkbox"
                                className="task-checkbox"
                                checked={task.completed}
                                readOnly
                              />
                              <span className="task-text">{task.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-dim)' }}>
              <GitFork size={48} style={{ marginBottom: '1.5rem', strokeWidth: '1.25' }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-title)', color: 'var(--text-muted)' }}>
                No active learning path
              </h3>
              <p style={{ fontSize: '0.85rem', maxWidth: '300px' }}>
                Use the top panel form to generate a structured timeline guide.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Roadmap;
