import { useState, useEffect } from 'react';
import './App.css';
import { 
  LayoutDashboard, 
  UserCircle, 
  FileText, 
  GitFork, 
  Compass, 
  LogOut,
  Sparkles
} from 'lucide-react';

import LoginRegister from './pages/LoginRegister';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import ResumeScanner from './pages/ResumeScanner';
import Roadmap from './pages/Roadmap';
import CopilotTools from './pages/CopilotTools';

export const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [apiStatus, setApiStatus] = useState('checking'); // checking, online, offline

  const handleLogout = () => {
    setToken('');
    setUser(null);
    setCurrentPage('dashboard');
    localStorage.removeItem('token');
  };

  // Verify backend connectivity
  useEffect(() => {
    fetch('http://localhost:5000/')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'online') {
          setApiStatus('online');
        } else {
          setApiStatus('offline');
        }
      })
      .catch(() => {
        setApiStatus('offline');
      });
  }, []);

  // Fetch logged in user profile when token is set
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      fetch(`${API_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
        .then(res => {
          if (!res.ok) {
            throw new Error('Session expired');
          }
          return res.json();
        })
        .then(data => {
          setUser(data);
        })
        .catch(err => {
          console.error(err.message);
          handleLogout();
        });
    }
  }, [token]);

  // If not logged in, force LoginRegister view
  if (!token || !user) {
    return (
      <div className="app-container fade-in" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <LoginRegister setToken={setToken} />
      </div>
    );
  }

  // Render appropriate view page
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard token={token} user={user} setCurrentPage={setCurrentPage} />;
      case 'profile':
        return <Profile token={token} user={user} />;
      case 'resume':
        return <ResumeScanner token={token} user={user} />;
      case 'roadmap':
        return <Roadmap token={token} user={user} />;
      case 'tools':
        return <CopilotTools token={token} user={user} />;
      default:
        return <Dashboard token={token} user={user} setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="app-container fade-in">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo-container">
          <div className="logo-icon">DP</div>
          <span className="logo-text">DevPilot AI</span>
        </div>

        <ul className="nav-menu">
          <li 
            className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentPage('dashboard')}
          >
            <LayoutDashboard size={20} />
            <span className="nav-label">Dashboard</span>
          </li>
          
          <li 
            className={`nav-item ${currentPage === 'profile' ? 'active' : ''}`}
            onClick={() => setCurrentPage('profile')}
          >
            <UserCircle size={20} />
            <span className="nav-label">Career Profile</span>
          </li>

          <li 
            className={`nav-item ${currentPage === 'resume' ? 'active' : ''}`}
            onClick={() => setCurrentPage('resume')}
          >
            <FileText size={20} />
            <span className="nav-label">Resume ATS Scanner</span>
          </li>

          <li 
            className={`nav-item ${currentPage === 'roadmap' ? 'active' : ''}`}
            onClick={() => setCurrentPage('roadmap')}
          >
            <GitFork size={20} />
            <span className="nav-label">Interactive Path</span>
          </li>

          <li 
            className={`nav-item ${currentPage === 'tools' ? 'active' : ''}`}
            onClick={() => setCurrentPage('tools')}
          >
            <Compass size={20} />
            <span className="nav-label">Career Advisory</span>
          </li>
        </ul>

        {/* Sidebar Footer */}
        <div className="nav-menu nav-item-bottom">
          <div className="nav-item" style={{ cursor: 'default', color: 'var(--text-dim)', fontSize: '0.8rem' }}>
            <Sparkles size={16} style={{ color: apiStatus === 'online' ? 'var(--secondary)' : 'var(--accent)' }} />
            <span className="nav-label">
              API Status: {apiStatus === 'online' ? 'Online' : apiStatus === 'checking' ? 'Connecting...' : 'Offline'}
            </span>
          </div>
          
          <div className="nav-item" onClick={handleLogout} style={{ color: 'var(--accent)' }}>
            <LogOut size={20} />
            <span className="nav-label">Logout</span>
          </div>
        </div>
      </aside>

      {/* Main Viewport Content */}
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
