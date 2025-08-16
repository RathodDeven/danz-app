import React, { useState, useEffect, useRef } from 'react';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const [streak] = useState(7);
  const [todayMinutes] = useState(45);
  const [todayCalories] = useState(320);
  const [todaySongs] = useState(12);
  const [userLevel] = useState('Intermediate');
  const [userXP] = useState(2450);
  const [userName] = useState('Dancer');
  
  // Animation refs
  const fadeAnim = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);
  
  useEffect(() => {
    // Animate on mount
    if (fadeAnim.current) {
      fadeAnim.current.style.opacity = '0';
      fadeAnim.current.style.transform = 'translateY(50px)';
      setTimeout(() => {
        if (fadeAnim.current) {
          fadeAnim.current.style.transition = 'all 1s ease-out';
          fadeAnim.current.style.opacity = '1';
          fadeAnim.current.style.transform = 'translateY(0)';
        }
      }, 100);
    }
    
    // Animate cards with delay
    cardsRef.current.forEach((card, index) => {
      if (card) {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        setTimeout(() => {
          card.style.transition = 'all 0.6s ease-out';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, 200 + (index * 100));
      }
    });
  }, []);
  
  const addCardRef = (el: HTMLDivElement | null, index: number) => {
    if (el) cardsRef.current[index] = el;
  };

  return (
    <div className="dashboard">
      {/* Header Section */}
      <div className="dashboard-header" ref={fadeAnim}>
        <div className="header-top">
          <img 
            src="/danz-name-white.png" 
            alt="DANZ" 
            className="logo-image"
            onError={(e) => {
              // Fallback to text if logo not found
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const textLogo = document.createElement('span');
              textLogo.className = 'logo-text';
              textLogo.textContent = 'DANZ';
              target.parentNode?.appendChild(textLogo);
            }}
          />
          <div className="header-right">
            <button className="notification-button">
              <span className="icon">🔔</span>
            </button>
            <button className="profile-button">
              <span className="profile-initial">{userName.charAt(0).toUpperCase()}</span>
            </button>
          </div>
        </div>
        
        <h1 className="greeting">Welcome back, {userName}!</h1>
        <p className="sub-greeting">Ready to move today?</p>
      </div>

      {/* Progress Card */}
      <div className="progress-card" ref={(el) => addCardRef(el, 0)}>
        <div className="progress-header">
          <span className="progress-title">Your Journey</span>
          <button className="trophy-button">
            <span className="trophy-icon">🏆</span>
          </button>
        </div>
        
        <div className="main-streak">
          <span className="fire-icon">🔥</span>
          <div className="streak-amount">{streak}</div>
          <div className="streak-text">Day Streak</div>
        </div>
        
        <div className="progress-stats">
          <div className="progress-stat">
            <div className="progress-stat-label">Level</div>
            <div className="progress-stat-value">{userLevel}</div>
          </div>
          <div className="progress-stat-divider"></div>
          <div className="progress-stat">
            <div className="progress-stat-label">Total XP</div>
            <div className="progress-stat-value purple">{userXP}</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions" ref={(el) => addCardRef(el, 1)}>
        <button className="action-button solo-dance">
          <div className="action-gradient">
            <span className="action-icon">🎵</span>
            <span className="action-text">Solo Dance</span>
          </div>
        </button>
        
        <button className="action-button find-events">
          <div className="action-gradient">
            <span className="action-icon">📍</span>
            <span className="action-text">Find Events</span>
          </div>
        </button>
      </div>

      {/* Today's Activity */}
      <div className="section" ref={(el) => addCardRef(el, 2)}>
        <h2 className="section-title">Today's Activity</h2>
        
        <div className="activity-card">
          <div className="activity-row">
            <div className="activity-item">
              <span className="activity-icon fire">🔥</span>
              <div className="activity-info">
                <div className="activity-value">{todayMinutes}</div>
                <div className="activity-label">Minutes</div>
              </div>
            </div>
            
            <div className="activity-item">
              <span className="activity-icon energy">⚡</span>
              <div className="activity-info">
                <div className="activity-value">{todayCalories}</div>
                <div className="activity-label">Calories</div>
              </div>
            </div>
            
            <div className="activity-item">
              <span className="activity-icon music">🎵</span>
              <div className="activity-info">
                <div className="activity-value">{todaySongs}</div>
                <div className="activity-label">Songs</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Challenges */}
      <div className="section" ref={(el) => addCardRef(el, 3)}>
        <div className="section-header">
          <h2 className="section-title">Daily Challenges</h2>
          <button className="see-all">See All</button>
        </div>
        
        <div className="challenges-scroll">
          <div className="challenge-card morning">
            <div className="challenge-gradient">
              <h3 className="challenge-title">Morning Mover</h3>
              <p className="challenge-desc">Dance for 10 minutes before noon</p>
              <div className="challenge-reward">
                <span className="star-icon">⭐</span>
                <span className="challenge-reward-text">+50 XP</span>
              </div>
            </div>
          </div>
          
          <div className="challenge-card beat">
            <div className="challenge-gradient">
              <h3 className="challenge-title">Beat Master</h3>
              <p className="challenge-desc">Hit 150+ BPM for 30 seconds</p>
              <div className="challenge-reward">
                <span className="star-icon">⭐</span>
                <span className="challenge-reward-text">+100 XP</span>
              </div>
            </div>
          </div>
          
          <div className="challenge-card social">
            <div className="challenge-gradient">
              <h3 className="challenge-title">Social Butterfly</h3>
              <p className="challenge-desc">Dance with 3 friends today</p>
              <div className="challenge-reward">
                <span className="star-icon">⭐</span>
                <span className="challenge-reward-text">+75 XP</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;