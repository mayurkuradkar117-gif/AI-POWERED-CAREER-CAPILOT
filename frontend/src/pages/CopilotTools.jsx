import { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Terminal, 
  FileEdit, 
  Search, 
  Send, 
  Check, 
  Copy, 
  Award
} from 'lucide-react';
import { API_URL } from '../App';

const INTERVIEW_QUESTIONS = {
  'frontend': {
    role: 'Frontend Engineer',
    question: 'What is the difference between client-side rendering (CSR) and server-side rendering (SSR), and in what scenarios would you choose Next.js over a standard SPA?'
  },
  'backend': {
    role: 'Backend Engineer',
    question: 'How do database indexes speed up query read performance, what is their underlying B-Tree data structure, and what are the negative impacts on write performance?'
  },
  'system-design': {
    role: 'System Design Architect',
    question: 'How would you design a distributed rate-limiting system for a public API cluster handling 100k requests/second? What caching strategies would you use to prevent database bottlenecks?'
  },
  'algorithms': {
    role: 'Algorithms Specialist',
    question: 'Describe how a hash table handles key-value mappings. Explain the mathematical difference between hash collision resolution strategies: open addressing vs. chaining.'
  }
};

function CopilotTools({ token }) {
  const [activeTab, setActiveTab] = useState('coach'); // coach, interview, cover-letter, networks

  // ================= TAB 1: AI COACH =================
  const [chatMessages, setChatMessages] = useState([
    { sender: 'ai', text: `Hello! I am your DevPilot AI career mentor. Ask me questions about structuring project portfolios, preparing for specific company tech reviews, or negotiating offers.` }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'coach') {
      scrollToBottom();
    }
  }, [chatMessages, activeTab]);

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || sendingChat) return;

    const userText = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setSendingChat(true);

    try {
      const response = await fetch(`${API_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userText,
          chatHistory: chatMessages
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setChatMessages(prev => [...prev, { sender: 'ai', text: data.reply }]);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, I encountered an error connecting to my core brain. Please try again.' }]);
    } finally {
      setSendingChat(false);
    }
  };

  // ================= TAB 2: MOCK INTERVIEW =================
  const [interviewRole, setInterviewRole] = useState('frontend');
  const [interviewAnswer, setInterviewAnswer] = useState('');
  const [grading, setGrading] = useState(null);
  const [gradingLoading, setGradingLoading] = useState(false);

  const handleGradeInterview = async (e) => {
    e.preventDefault();
    if (!interviewAnswer.trim() || gradingLoading) return;

    setGradingLoading(true);
    setGrading(null);

    const questionObj = INTERVIEW_QUESTIONS[interviewRole];

    try {
      const response = await fetch(`${API_URL}/ai/interview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          targetRole: questionObj.role,
          question: questionObj.question,
          answer: interviewAnswer
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setGrading(data);
    } catch (err) {
      console.error(err);
      alert('Error grading interview response.');
    } finally {
      setGradingLoading(false);
    }
  };

  const resetInterview = () => {
    setInterviewAnswer('');
    setGrading(null);
  };

  // ================= TAB 3: COVER LETTER =================
  const [clJobTitle, setClJobTitle] = useState('');
  const [clCompany, setClCompany] = useState('');
  const [clDesc, setClDesc] = useState('');
  const [clOutput, setClOutput] = useState('');
  const [clLoading, setClLoading] = useState(false);
  const [copiedCl, setCopiedCl] = useState(false);

  const handleGenerateCoverLetter = async (e) => {
    e.preventDefault();
    if (!clJobTitle || !clCompany || clLoading) return;

    setClLoading(true);
    setClOutput('');
    setCopiedCl(false);

    try {
      // Get profile info to tailer details if available
      const profileRes = await fetch(`${API_URL}/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const profileData = await profileRes.json();
      const profileSummary = profileData 
        ? `Developer with skills: ${profileData.skills.join(', ')}. Bio: ${profileData.bio}` 
        : '';

      const response = await fetch(`${API_URL}/ai/cover-letter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          jobTitle: clJobTitle,
          companyName: clCompany,
          jobDescription: clDesc,
          profileInfo: profileSummary
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setClOutput(data.coverLetter);
    } catch (err) {
      console.error(err);
      alert('Error generating cover letter.');
    } finally {
      setClLoading(false);
    }
  };

  const copyToClipboard = (text, setCopiedFlag) => {
    navigator.clipboard.writeText(text);
    setCopiedFlag(true);
    setTimeout(() => setCopiedFlag(false), 2000);
  };

  // ================= TAB 4: PROFILE NETWORKS =================
  // LinkedIn state
  const [liHeadline, setLiHeadline] = useState('');
  const [liSummary, setLiSummary] = useState('');
  const [liResult, setLiResult] = useState(null);
  const [liLoading, setLiLoading] = useState(false);

  // GitHub state
  const [ghUsername, setGhUsername] = useState('');
  const [ghResult, setGhResult] = useState(null);
  const [ghLoading, setGhLoading] = useState(false);

  const handleOptimizeLinkedIn = async (e) => {
    e.preventDefault();
    setLiLoading(true);
    setLiResult(null);

    try {
      // Get skills from profile to suggest improvements
      const profileRes = await fetch(`${API_URL}/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const profileData = await profileRes.json();
      const userSkills = profileData ? profileData.skills.join(', ') : '';

      const response = await fetch(`${API_URL}/ai/linkedin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentHeadline: liHeadline,
          currentSummary: liSummary,
          skills: userSkills
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setLiResult(data);
    } catch (err) {
      console.error(err);
      alert('Error generating LinkedIn optimizations.');
    } finally {
      setLiLoading(false);
    }
  };

  const handleAnalyzeGitHub = async (e) => {
    e.preventDefault();
    if (!ghUsername) return;

    setGhLoading(true);
    setGhResult(null);

    try {
      const response = await fetch(`${API_URL}/ai/github`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ githubUsername: ghUsername })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      setGhResult(data);
    } catch (err) {
      console.error(err);
      alert('Error analyzing GitHub profile.');
    } finally {
      setGhLoading(false);
    }
  };

  return (
    <div className="fade-in">
      {/* Title */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem', fontFamily: 'var(--font-title)' }}>Career Advisory Tools</h1>
        <p style={{ color: 'var(--text-muted)' }}>Interact with AI models tailored for chat mentorship, code testing, and cover letter tailoring.</p>
      </div>

      {/* Tabs Menu */}
      <div className="tabs-header">
        <button 
          className={`tab-btn ${activeTab === 'coach' ? 'active' : ''}`}
          onClick={() => setActiveTab('coach')}
        >
          <MessageSquare size={16} style={{ marginRight: '0.25rem', verticalAlign: 'middle' }} /> AI Mentor Chat
        </button>
        <button 
          className={`tab-btn ${activeTab === 'interview' ? 'active' : ''}`}
          onClick={() => setActiveTab('interview')}
        >
          <Terminal size={16} style={{ marginRight: '0.25rem', verticalAlign: 'middle' }} /> Mock Interview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'cover-letter' ? 'active' : ''}`}
          onClick={() => setActiveTab('cover-letter')}
        >
          <FileEdit size={16} style={{ marginRight: '0.25rem', verticalAlign: 'middle' }} /> Cover Letter Builder
        </button>
        <button 
          className={`tab-btn ${activeTab === 'networks' ? 'active' : ''}`}
          onClick={() => setActiveTab('networks')}
        >
          <Search size={16} style={{ marginRight: '0.25rem', verticalAlign: 'middle' }} /> Profile Networks
        </button>
      </div>

      {/* ================= TAB 1 VIEW: AI COACH ================= */}
      {activeTab === 'coach' && (
        <div className="glass-panel chat-window fade-in">
          <div className="chat-messages">
            {chatMessages.map((msg, i) => (
              <div 
                key={i} 
                className={`chat-bubble ${msg.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}
              >
                {msg.text}
              </div>
            ))}
            {sendingChat && (
              <div className="chat-bubble chat-bubble-ai" style={{ display: 'flex', gap: '0.25rem' }}>
                <span className="dot" style={{ animation: 'pulse 1s infinite' }}>•</span>
                <span className="dot" style={{ animation: 'pulse 1s infinite 0.2s' }}>•</span>
                <span className="dot" style={{ animation: 'pulse 1s infinite 0.4s' }}>•</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <form onSubmit={handleSendChat} className="chat-input-area">
            <input
              type="text"
              className="form-input"
              placeholder="Ask anything (e.g. How do I prepare for a Senior Node.js interview?)..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={sendingChat}
              required
            />
            <button type="submit" className="btn btn-primary" disabled={sendingChat}>
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      {/* ================= TAB 2 VIEW: MOCK INTERVIEW ================= */}
      {activeTab === 'interview' && (
        <div className="glass-panel fade-in" style={{ padding: '2rem' }}>
          {!grading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                {Object.keys(INTERVIEW_QUESTIONS).map((key) => (
                  <div 
                    key={key}
                    onClick={() => setInterviewRole(key)}
                    className="glass-panel"
                    style={{
                      padding: '1rem',
                      cursor: 'pointer',
                      background: interviewRole === key ? 'rgba(124,58,237,0.08)' : 'rgba(255,255,255,0.01)',
                      borderColor: interviewRole === key ? 'var(--primary)' : 'var(--border-glass)',
                      textAlign: 'center'
                    }}
                  >
                    <h4 style={{ fontWeight: '700', fontSize: '0.95rem', fontFamily: 'var(--font-title)' }}>
                      {INTERVIEW_QUESTIONS[key].role}
                    </h4>
                  </div>
                ))}
              </div>

              {/* Display Question */}
              <div style={{ background: 'rgba(255,255,255,0.02)', borderLeft: '4px solid var(--primary)', padding: '1.25rem', borderRadius: '4px' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                  Technical Interview Question
                </h4>
                <p style={{ fontSize: '1.05rem', fontWeight: '600', lineHeight: '1.5' }}>
                  {INTERVIEW_QUESTIONS[interviewRole].question}
                </p>
              </div>

              {/* Answer Input */}
              <form onSubmit={handleGradeInterview}>
                <div className="form-group">
                  <label className="form-label">Type Your Comprehensive Answer</label>
                  <textarea
                    rows="8"
                    className="form-input"
                    placeholder="Provide code snippets, architecture details, and conceptual definitions..."
                    value={interviewAnswer}
                    onChange={(e) => setInterviewAnswer(e.target.value)}
                    required
                    style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}
                    disabled={gradingLoading}
                  />
                </div>
                
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={gradingLoading}>
                  {gradingLoading ? 'Submitting & Grading Answer...' : 'Submit Answer For Grading'}
                </button>
              </form>
            </div>
          ) : (
            <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-title)' }}>Evaluation Scorecard</h3>
                <button onClick={resetInterview} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                  Try Another Question
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem', alignItems: 'center' }}>
                {/* Score Gauge */}
                <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                  <Award size={48} style={{ color: 'var(--secondary)', marginBottom: '0.5rem' }} />
                  <div style={{ fontSize: '3rem', fontWeight: '800', fontFamily: 'var(--font-title)', color: 'var(--text-main)' }}>
                    {grading.score}<span style={{ fontSize: '1.5rem', color: 'var(--text-dim)' }}>/10</span>
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600' }}>Overall Accuracy</div>
                </div>

                {/* Submetrics bars */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                      <span style={{ fontWeight: '600' }}>Communication Quality</span>
                      <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{grading.communicationScore}%</span>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${grading.communicationScore}%`, height: '100%', background: 'var(--primary)' }}></div>
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                      <span style={{ fontWeight: '600' }}>Delivery Confidence</span>
                      <span style={{ color: 'var(--secondary)', fontWeight: '700' }}>{grading.confidenceScore}%</span>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${grading.confidenceScore}%`, height: '100%', background: 'var(--secondary)' }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feedback text */}
              <div>
                <h4 style={{ fontSize: '0.95rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', fontFamily: 'var(--font-title)' }}>
                  Recruiter Feedback
                </h4>
                <div style={{ 
                  background: 'rgba(255,255,255,0.01)',
                  padding: '1.5rem',
                  border: '1px solid var(--border-glass)',
                  borderRadius: '8px',
                  lineHeight: '1.6',
                  fontSize: '0.95rem'
                }}>
                  {grading.feedback}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3 VIEW: COVER LETTER ================= */}
      {activeTab === 'cover-letter' && (
        <div className="glass-panel fade-in" style={{ padding: '2rem' }}>
          <div className="grid-2">
            <form onSubmit={handleGenerateCoverLetter} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Job Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Software Engineer"
                  value={clJobTitle}
                  onChange={(e) => setClJobTitle(e.target.value)}
                  required
                  disabled={clLoading}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="OpenAI"
                  value={clCompany}
                  onChange={(e) => setClCompany(e.target.value)}
                  required
                  disabled={clLoading}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Job Description (Optional)</label>
                <textarea
                  rows="5"
                  className="form-input"
                  placeholder="Paste details to tailor key skills..."
                  value={clDesc}
                  onChange={(e) => setClDesc(e.target.value)}
                  disabled={clLoading}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={clLoading}>
                {clLoading ? 'AI Drafting Cover Letter...' : 'Draft Cover Letter'}
              </button>
            </form>

            {/* Output view */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {clOutput ? (
                <div className="glass-panel fade-in" style={{ padding: '1.5rem', height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
                    <h4 style={{ fontWeight: '700', fontFamily: 'var(--font-title)' }}>Generated Draft</h4>
                    <button 
                      onClick={() => copyToClipboard(clOutput, setCopiedCl)}
                      className="btn btn-secondary" 
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                    >
                      {copiedCl ? <Check size={14} /> : <Copy size={14} />} {copiedCl ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  
                  <textarea
                    readOnly
                    value={clOutput}
                    style={{
                      flex: 1,
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-main)',
                      fontFamily: 'var(--font-body)',
                      fontSize: '0.9rem',
                      lineHeight: '1.5',
                      resize: 'none',
                      outline: 'none',
                      minHeight: '300px'
                    }}
                  />
                </div>
              ) : (
                <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-dim)' }}>
                  <FileEdit size={36} style={{ marginBottom: '1rem' }} />
                  <p style={{ fontSize: '0.85rem' }}>Submit the left panel form to generate cover letters.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4 VIEW: PROFILE NETWORKS ================= */}
      {activeTab === 'networks' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Card 1: LinkedIn */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', fontFamily: 'var(--font-title)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0077b5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg> LinkedIn Optimizations
            </h3>

            <div className="grid-2">
              <form onSubmit={handleOptimizeLinkedIn} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Current Headline</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Student at MIT"
                    value={liHeadline}
                    onChange={(e) => setLiHeadline(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Current Summary</label>
                  <textarea
                    rows="4"
                    className="form-input"
                    placeholder="I write code..."
                    value={liSummary}
                    onChange={(e) => setLiSummary(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={liLoading}>
                  {liLoading ? 'Generating Headline & Summary...' : 'Analyze LinkedIn Profile'}
                </button>
              </form>

              {/* LinkedIn Result */}
              <div>
                {liResult ? (
                  <div className="glass-panel fade-in" style={{ padding: '1.5rem', height: '100%', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Recruiter Optimization metrics</span>
                      <span style={{ color: 'var(--secondary)', fontWeight: '800', fontSize: '1.2rem', fontFamily: 'var(--font-title)' }}>
                        Score: {liResult.profileStrengthScore}%
                      </span>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                      <h5 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Recommended Headline</h5>
                      <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600' }}>
                        {liResult.headline}
                      </div>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                      <h5 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Optimized Summary</h5>
                      <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', borderRadius: '6px', fontSize: '0.85rem', lineHeight: '1.4', maxHeight: '150px', overflowY: 'auto' }}>
                        {liResult.summary}
                      </div>
                    </div>

                    <div>
                      <h5 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Keywords to Include</h5>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                        {liResult.suggestedKeywords.map((kw, i) => (
                          <span key={i} className="pill-badge" style={{ fontSize: '0.7rem' }}>{kw}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-dim)' }}>
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '1rem' }}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
                    <p style={{ fontSize: '0.85rem' }}>Submit the left panel form to optimize headline details.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Card 2: GitHub */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', fontFamily: 'var(--font-title)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/></svg> GitHub Repository Reviewer
            </h3>

            <div className="grid-2">
              <form onSubmit={handleAnalyzeGitHub} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">GitHub Username</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="octocat"
                    value={ghUsername}
                    onChange={(e) => setGhUsername(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={ghLoading}>
                  {ghLoading ? 'Analyzing Code Repos...' : 'Scan GitHub Portfolio'}
                </button>
              </form>

              {/* GitHub Result */}
              <div>
                {ghResult ? (
                  <div className="glass-panel fade-in" style={{ padding: '1.5rem', height: '100%', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                      <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Repositories</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: '700' }}>{ghResult.repositoriesCount}</div>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Contributions</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: '700' }}>{ghResult.contributionsCount}</div>
                      </div>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                      <h5 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Auditor Analysis</h5>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                        {ghResult.analysis}
                      </p>
                    </div>

                    <div>
                      <h5 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Portfolio Project Recommendations</h5>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {ghResult.projectRecommendations.map((proj, i) => (
                          <div key={i} style={{ background: 'rgba(124, 58, 237, 0.05)', border: '1px solid rgba(124, 58, 237, 0.15)', borderRadius: '6px', padding: '0.75rem' }}>
                            <div style={{ fontWeight: '600', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--secondary)' }}>
                              {proj.title}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.3' }}>
                              {proj.description}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-dim)' }}>
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '1rem' }}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/></svg>
                    <p style={{ fontSize: '0.85rem' }}>Enter a profile name to fetch simulated contributions.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CopilotTools;
