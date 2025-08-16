import React, { useState } from 'react';
import './Profile.css';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: number;
  maxProgress?: number;
}

const Profile: React.FC = () => {
  const [activeTab, setActiveTab] = useState('stats');
  
  const achievements: Achievement[] = [
    {
      id: '1',
      title: 'First Steps',
      description: 'Complete your first dance session',
      icon: '👟',
      unlocked: true
    },
    {
      id: '2',
      title: 'Week Warrior',
      description: 'Dance 7 days in a row',
      icon: '🗓️',
      unlocked: true
    },
    {
      id: '3',
      title: 'Social Butterfly',
      description: 'Attend 10 events',
      icon: '🦋',
      unlocked: false,
      progress: 7,
      maxProgress: 10
    },
    {
      id: '4',
      title: 'Dance Master',
      description: 'Reach 10,000 total XP',
      icon: '👑',
      unlocked: false,
      progress: 4500,
      maxProgress: 10000
    }
  ];
  
  const stats = [
    { label: 'Total Dances', value: '147', icon: '💃' },
    { label: 'Hours Danced', value: '73.5', icon: '⏱️' },
    { label: 'Calories Burned', value: '12,450', icon: '🔥' },
    { label: 'Events Attended', value: '23', icon: '🎭' }
  ];
  
  const danceHistory = [
    { date: 'Today', duration: '25 min', xp: 250, calories: 185 },
    { date: 'Yesterday', duration: '30 min', xp: 300, calories: 220 },
    { date: 'Dec 12', duration: '45 min', xp: 450, calories: 330 },
    { date: 'Dec 11', duration: '20 min', xp: 200, calories: 150 }
  ];

  return (
    <div className="profile-screen">
      {/* Header */}
      <div className="profile-header">
        <div className="profile-cover" />
        
        <div className="profile-info">
          <div className="profile-avatar-container">
            <div className="profile-avatar">
              <span className="avatar-emoji">🕺</span>
            </div>
            <div className="profile-level-badge">
              <span>Lvl 15</span>
            </div>
          </div>
          
          <h1 className="profile-name">Dance Warrior</h1>
          <p className="profile-username">@dancerlife</p>
          
          <div className="profile-stats-row">
            <div className="profile-stat">
              <span className="stat-value">4.5K</span>
              <span className="stat-label">XP</span>
            </div>
            <div className="profile-stat">
              <span className="stat-value">234</span>
              <span className="stat-label">Followers</span>
            </div>
            <div className="profile-stat">
              <span className="stat-value">89</span>
              <span className="stat-label">Following</span>
            </div>
          </div>
          
          <button className="edit-profile-button">
            Edit Profile
          </button>
        </div>
      </div>
      
      {/* Tabs */}
      <div className="profile-tabs">
        <button 
          className={`profile-tab ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          Stats
        </button>
        <button 
          className={`profile-tab ${activeTab === 'achievements' ? 'active' : ''}`}
          onClick={() => setActiveTab('achievements')}
        >
          Achievements
        </button>
        <button 
          className={`profile-tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          History
        </button>
      </div>
      
      {/* Tab Content */}
      <div className="profile-content">
        {activeTab === 'stats' && (
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card">
                <span className="stat-icon">{stat.icon}</span>
                <span className="stat-value">{stat.value}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
            
            {/* Progress Chart */}
            <div className="progress-chart">
              <h3 className="chart-title">This Week's Progress</h3>
              <div className="chart-bars">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
                  <div key={index} className="chart-bar-container">
                    <div 
                      className="chart-bar" 
                      style={{ 
                        height: `${Math.random() * 80 + 20}%`,
                        background: index < 5 ? 'linear-gradient(180deg, #FF6EC7, #B967FF)' : 'rgba(255, 255, 255, 0.1)'
                      }}
                    />
                    <span className="chart-label">{day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'achievements' && (
          <div className="achievements-grid">
            {achievements.map(achievement => (
              <div 
                key={achievement.id} 
                className={`achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}`}
              >
                <div className="achievement-icon">{achievement.icon}</div>
                <div className="achievement-info">
                  <h4 className="achievement-title">{achievement.title}</h4>
                  <p className="achievement-description">{achievement.description}</p>
                  {!achievement.unlocked && achievement.progress && (
                    <div className="achievement-progress">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill" 
                          style={{ width: `${(achievement.progress / achievement.maxProgress!) * 100}%` }}
                        />
                      </div>
                      <span className="progress-text">
                        {achievement.progress}/{achievement.maxProgress}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {activeTab === 'history' && (
          <div className="history-list">
            {danceHistory.map((session, index) => (
              <div key={index} className="history-item">
                <div className="history-date">{session.date}</div>
                <div className="history-details">
                  <div className="history-stat">
                    <span className="history-icon">⏱️</span>
                    <span>{session.duration}</span>
                  </div>
                  <div className="history-stat">
                    <span className="history-icon">⚡</span>
                    <span>{session.xp} XP</span>
                  </div>
                  <div className="history-stat">
                    <span className="history-icon">🔥</span>
                    <span>{session.calories} cal</span>
                  </div>
                </div>
              </div>
            ))}
            
            <button className="load-more-button">
              Load More History
            </button>
          </div>
        )}
      </div>
      
      {/* Settings Button */}
      <button className="settings-fab">
        ⚙️
      </button>
    </div>
  );
};

export default Profile;