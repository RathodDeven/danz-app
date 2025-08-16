import React, { useState, useEffect, useRef } from 'react';
import './Dance.css';

const Dance: React.FC = () => {
  const [seconds, setSeconds] = useState(0);
  const [bpm, setBpm] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [xpEarned, setXpEarned] = useState(0);
  const [caloriesBurned, setCaloriesBurned] = useState(0);
  
  // Animation refs
  const pulseRef = useRef<HTMLDivElement>(null);
  
  // Calculate progress (3 minute sessions)
  const sessionGoal = 180; // 3 minutes in seconds
  const progress = Math.min((seconds / sessionGoal) * 100, 100);
  
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isActive) {
      interval = setInterval(() => {
        setSeconds(s => s + 1);
        
        // Simulate BPM changes
        if (Math.random() > 0.7) {
          setBpm(Math.floor(Math.random() * 40) + 100);
        }
        
        // Calculate XP earned (2 XP per second)
        setXpEarned(prev => prev + 2);
        
        // Calculate calories (roughly 0.1 per second)
        setCaloriesBurned(prev => prev + 0.1);
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      if (interval) clearInterval(interval);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, seconds]);
  
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  const handlePauseResume = () => {
    setIsActive(!isActive);
  };
  
  const handleStop = () => {
    alert(`Session Complete! You danced for ${formatTime(seconds)} and earned ${xpEarned} XP!`);
    // Reset everything
    setSeconds(0);
    setXpEarned(0);
    setCaloriesBurned(0);
    setBpm(0);
    setIsActive(false);
  };

  return (
    <div className="dance-screen">
      <div className="dance-header">
        <h1 className="dance-title">Dance Session</h1>
        <p className="dance-subtitle">Let your body move to the rhythm</p>
      </div>
      
      <div className="timer-container">
        <div className="timer-ring" ref={pulseRef}>
          <svg className="progress-ring" width="280" height="280">
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF6EC7" />
                <stop offset="100%" stopColor="#B967FF" />
              </linearGradient>
            </defs>
            <circle
              className="progress-ring-circle-bg"
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="20"
              fill="transparent"
              r="130"
              cx="140"
              cy="140"
            />
            <circle
              className="progress-ring-circle"
              stroke="url(#gradient)"
              strokeWidth="20"
              fill="transparent"
              r="130"
              cx="140"
              cy="140"
              style={{
                strokeDasharray: `${2 * Math.PI * 130}`,
                strokeDashoffset: `${2 * Math.PI * 130 * (1 - progress / 100)}`,
                transform: 'rotate(-90deg)',
                transformOrigin: 'center',
                transition: 'stroke-dashoffset 0.5s ease'
              }}
            />
          </svg>
          
          <div className="timer-content">
            <div className="timer-display">{formatTime(seconds)}</div>
            <div className="timer-label">Dance Time</div>
            
            {bpm > 0 && (
              <div className="bpm-display">
                <span className="bpm-value">{bpm}</span>
                <span className="bpm-label">BPM</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="stats-container">
        <div className="stat-item">
          <span className="stat-icon">⚡</span>
          <span className="stat-value">{xpEarned}</span>
          <span className="stat-label">XP Earned</span>
        </div>
        
        <div className="stat-item">
          <span className="stat-icon">🔥</span>
          <span className="stat-value">{Math.floor(caloriesBurned)}</span>
          <span className="stat-label">Calories</span>
        </div>
        
        <div className="stat-item">
          <span className="stat-icon">🎵</span>
          <span className="stat-value">{Math.floor(seconds / 30)}</span>
          <span className="stat-label">Songs</span>
        </div>
      </div>
      
      <div className="control-buttons">
        <button 
          className="control-button pause-button"
          onClick={handlePauseResume}
        >
          <span className="control-icon">{isActive ? '⏸️' : '▶️'}</span>
          <span className="control-text">{isActive ? 'Pause' : 'Resume'}</span>
        </button>
        
        <button 
          className="control-button stop-button"
          onClick={handleStop}
        >
          <span className="control-icon">⏹️</span>
          <span className="control-text">End Session</span>
        </button>
      </div>
      
      <div className="motivational-text">
        {seconds < 30 && "🎵 Feel the rhythm!"}
        {seconds >= 30 && seconds < 60 && "🔥 You're on fire!"}
        {seconds >= 60 && seconds < 120 && "💪 Keep it going!"}
        {seconds >= 120 && seconds < 180 && "⭐ Amazing moves!"}
        {seconds >= 180 && "🏆 Dance champion!"}
      </div>
    </div>
  );
};

export default Dance;