import { useState } from 'react';
import Dashboard from './components/Dashboard';
import Feed from './components/Feed';
import Dance from './components/Dance';
import Discover from './components/Discover';
import Profile from './components/Profile';
import { HomeIcon, CompassIcon, DanceIcon, FeedIcon, ProfileIcon } from './components/Icons';
import './App.css';
import './styles/responsive.css';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [showDance, setShowDance] = useState(false);
  const [showDanzModal, setShowDanzModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Simulate loading for demo
  // useEffect(() => {
  //   setTimeout(() => setLoading(false), 1500);
  // }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <img src="/danz-icon-pink.png" alt="DANZ" className="loading-logo" />
        <div className="spinner"></div>
        <p className="loading-text">Loading your dance journey...</p>
      </div>
    );
  }

  return (
    <div className="app-wrapper">
      <div className="app-container">
        <div className="main-content">
          {showDance ? (
            <Dance />
          ) : (
            <>
              {activeTab === 'home' && <Dashboard />}
              {activeTab === 'discover' && <Discover />}
              {activeTab === 'feed' && <Feed />}
              {activeTab === 'profile' && <Profile />}
            </>
          )}
        </div>

        {/* Bottom Tab Bar */}
        <div className="tab-bar">
          <div 
            className={`tab-item ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => setActiveTab('home')}
          >
            <HomeIcon size={22} color={activeTab === 'home' ? '#FF6EC7' : 'rgba(255, 255, 255, 0.6)'} />
            <span className="tab-label">Home</span>
          </div>
          
          <div 
            className={`tab-item ${activeTab === 'discover' ? 'active' : ''}`}
            onClick={() => setActiveTab('discover')}
          >
            <CompassIcon size={22} color={activeTab === 'discover' ? '#FF6EC7' : 'rgba(255, 255, 255, 0.6)'} />
            <span className="tab-label">Discover</span>
          </div>
          
          <div 
            className="tab-item danz-button"
            onClick={() => setShowDanzModal(true)}
          >
            <div className="danz-button-inner">
              <DanceIcon size={24} color="white" />
            </div>
            <span className="tab-label">DANZ</span>
          </div>
          
          <div 
            className={`tab-item ${activeTab === 'feed' ? 'active' : ''}`}
            onClick={() => setActiveTab('feed')}
          >
            <FeedIcon size={22} color={activeTab === 'feed' ? '#FF6EC7' : 'rgba(255, 255, 255, 0.6)'} />
            <span className="tab-label">Feed</span>
          </div>
          
          <div 
            className={`tab-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <ProfileIcon size={22} color={activeTab === 'profile' ? '#FF6EC7' : 'rgba(255, 255, 255, 0.6)'} />
            <span className="tab-label">My DANZ</span>
          </div>
        </div>

        {/* DANZ Modal */}
        {showDanzModal && (
          <div className="modal-overlay" onClick={() => setShowDanzModal(false)}>
            <div className="danz-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">How would you like to DANZ?</h2>
                <button className="modal-close" onClick={() => setShowDanzModal(false)}>
                  ✕
                </button>
              </div>
              
              <div className="modal-options">
                <button 
                  className="modal-option scan-qr"
                  onClick={() => {
                    setShowDanzModal(false);
                    // Handle QR scan
                    alert('QR Scanner would open here');
                  }}
                >
                  <div className="option-icon">📷</div>
                  <div className="option-content">
                    <h3 className="option-title">Scan QR Code</h3>
                    <p className="option-description">Join an event with QR code</p>
                  </div>
                  <div className="option-arrow">→</div>
                </button>
                
                <button 
                  className="modal-option enter-code"
                  onClick={() => {
                    setShowDanzModal(false);
                    // Handle enter code
                    const code = prompt('Enter event code:');
                    if (code) {
                      alert(`Joining event with code: ${code}`);
                    }
                  }}
                >
                  <div className="option-icon">🔢</div>
                  <div className="option-content">
                    <h3 className="option-title">Enter Code</h3>
                    <p className="option-description">Type in an event code</p>
                  </div>
                  <div className="option-arrow">→</div>
                </button>
                
                <button 
                  className="modal-option solo-dance"
                  onClick={() => {
                    setShowDanzModal(false);
                    setShowDance(true);
                  }}
                >
                  <div className="option-icon">🕺</div>
                  <div className="option-content">
                    <h3 className="option-title">Solo Dance</h3>
                    <p className="option-description">Start dancing on your own</p>
                  </div>
                  <div className="option-arrow">→</div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;