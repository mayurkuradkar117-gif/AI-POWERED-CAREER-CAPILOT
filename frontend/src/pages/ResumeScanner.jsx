import React, { useState, useEffect, useRef } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, HelpCircle, History, ArrowRight } from 'lucide-react';
import { API_URL } from '../App';

function ResumeScanner({ token, user }) {
  const [resumes, setResumes] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  
  // Currently inspected resume (defaults to latest upload)
  const [inspectedResume, setInspectedResume] = useState(null);

  const fileInputRef = useRef(null);

  const fetchResumeHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/resume`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setResumes(data);
      if (data && data.length > 0) {
        setInspectedResume(data[0]); // default view latest
      }
    } catch (err) {
      console.error('Error fetching resume history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchResumeHistory();
  }, [token]);

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size exceeds 5MB limit');
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('resume', selectedFile);

    try {
      const response = await fetch(`${API_URL}/resume/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'File upload and scanning failed');
      }

      setSelectedFile(null);
      // Re-fetch history to include new resume
      await fetchResumeHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const selectDropzone = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem', fontFamily: 'var(--font-title)' }}>Resume ATS Scanner</h1>
        <p style={{ color: 'var(--text-muted)' }}>Audit your resume compatibility, match keyword alignment, and parse strengths.</p>
      </div>

      <div className="grid-2">
        {/* Left Column - Uploader & History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Card: Drag Drop Uploader */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', fontFamily: 'var(--font-title)' }}>Upload Resume</h3>
            
            <form onSubmit={handleUpload}>
              <div 
                onClick={selectDropzone}
                style={{
                  border: '2px dashed var(--border-glass)',
                  borderRadius: '12px',
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: 'rgba(255,255,255,0.01)',
                  transition: 'all 0.2s ease',
                  marginBottom: '1.5rem'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = 'var(--primary)';
                  e.currentTarget.style.background = 'rgba(124, 58, 237, 0.02)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-glass)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.01)';
                }}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileChange}
                />
                
                <Upload size={36} style={{ color: 'var(--primary)', marginBottom: '1rem' }} />
                <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem', fontFamily: 'var(--font-title)' }}>
                  {selectedFile ? selectedFile.name : 'Select or drag your resume file'}
                </h4>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                  Supports PDF, DOCX, DOC, or TXT (Max 5MB)
                </p>
              </div>

              {error && (
                <div style={{ background: 'rgba(244,63,94,0.1)', color: 'var(--accent)', border: '1px solid rgba(244,63,94,0.2)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
                  {error}
                </div>
              )}

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%' }}
                disabled={!selectedFile || uploading}
              >
                {uploading ? 'Analyzing with AI Model...' : 'Upload & Audit Resume'}
              </button>
            </form>
          </div>

          {/* Card: History */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', fontFamily: 'var(--font-title)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <History size={18} style={{ color: 'var(--secondary)' }} /> Upload Archives
            </h3>

            {loadingHistory ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Fetching records...</p>
            ) : resumes.length === 0 ? (
              <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', textAlign: 'center', padding: '1rem 0' }}>
                No resumes uploaded in archive.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '250px', overflowY: 'auto' }}>
                {resumes.map((res) => (
                  <div 
                    key={res._id}
                    className={`glass-panel`}
                    onClick={() => setInspectedResume(res)}
                    style={{
                      padding: '0.75rem 1rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      background: inspectedResume?._id === res._id ? 'rgba(124,58,237,0.08)' : 'rgba(255,255,255,0.02)',
                      borderColor: inspectedResume?._id === res._id ? 'var(--primary)' : 'var(--border-glass)',
                      fontSize: '0.85rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
                      <FileText size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                      <span style={{ fontWeight: '600', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {res.fileName}
                      </span>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexShrink: 0 }}>
                      <span style={{ 
                        fontWeight: '700',
                        color: res.atsScore >= 80 ? 'var(--secondary)' : res.atsScore >= 65 ? 'var(--primary)' : 'var(--accent)'
                      }}>
                        {res.atsScore}%
                      </span>
                      <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>
                        {new Date(res.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Analysis */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {inspectedResume ? (
            <div className="glass-panel fade-in" style={{ padding: '2rem', height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-title)', wordBreak: 'break-all' }}>
                    {inspectedResume.fileName}
                  </h3>
                  <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                    Uploaded {new Date(inspectedResume.createdAt).toLocaleString()}
                  </span>
                </div>

                <a 
                  href={`http://localhost:5000${inspectedResume.fileUrl}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="btn btn-secondary" 
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                >
                  Download File
                </a>
              </div>

              {/* Gauge Score Display */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem', marginBottom: '2.5rem', background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                <div style={{ position: 'relative', width: '100px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
                    <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="transparent" />
                    <circle 
                      cx="50" 
                      cy="50" 
                      r="42" 
                      stroke="var(--secondary)" 
                      strokeWidth="8" 
                      fill="transparent" 
                      strokeDasharray={2 * Math.PI * 42}
                      strokeDashoffset={2 * Math.PI * 42 * (1 - inspectedResume.atsScore / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div style={{ position: 'absolute', fontFamily: 'var(--font-title)', fontWeight: '800', fontSize: '1.6rem' }}>
                    {inspectedResume.atsScore}%
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', fontFamily: 'var(--font-title)' }}>
                    {inspectedResume.atsScore >= 80 ? 'ATS Compatible' : inspectedResume.atsScore >= 65 ? 'Needs Keyword Tuning' : 'Optimization Required'}
                  </h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.4' }}>
                    {inspectedResume.atsScore >= 80 
                      ? 'This resume shows strong keyword compliance and is highly compatible with recruiter tracking setups.' 
                      : 'Adding specific technical missing keywords will help pass screening gate filters.'}
                  </p>
                </div>
              </div>

              {/* Missing Keywords list */}
              <div style={{ marginBottom: '1.75rem' }}>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', fontFamily: 'var(--font-title)' }}>
                  Missing Technical Keywords
                </h4>
                
                {inspectedResume.analysis.missingKeywords.length === 0 ? (
                  <p style={{ color: 'var(--secondary)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <CheckCircle size={16} /> All standard keywords accounted for!
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {inspectedResume.analysis.missingKeywords.map((kw, i) => (
                      <span key={i} className="pill-badge pill-badge-warning" style={{ fontSize: '0.8rem' }}>
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Strengths */}
              <div style={{ marginBottom: '1.75rem' }}>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', fontFamily: 'var(--font-title)' }}>
                  Resume Strengths
                </h4>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-main)', lineHeight: '1.5' }}>
                  {inspectedResume.analysis.strength}
                </p>
              </div>

              {/* Actionable Suggestions */}
              <div>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', fontFamily: 'var(--font-title)' }}>
                  Actionable Suggestions
                </h4>
                <div style={{ 
                  whiteSpace: 'pre-line', 
                  fontSize: '0.9rem', 
                  color: 'var(--text-muted)', 
                  lineHeight: '1.6',
                  background: 'rgba(255,255,255,0.01)',
                  padding: '1rem',
                  border: '1px solid var(--border-glass)',
                  borderRadius: '8px'
                }}>
                  {inspectedResume.analysis.suggestions}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-dim)' }}>
              <FileText size={48} style={{ marginBottom: '1.5rem', strokeWidth: '1.25' }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontFamily: 'var(--font-title)', color: 'var(--text-muted)' }}>
                No analysis selected
              </h3>
              <p style={{ fontSize: '0.85rem', maxWidth: '300px' }}>
                Upload your resume PDF in the left panel to scan keywords.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResumeScanner;
