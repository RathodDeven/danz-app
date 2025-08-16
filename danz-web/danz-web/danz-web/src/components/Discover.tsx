import React, { useState, useRef, useEffect } from 'react';
import './Discover.css';

interface Event {
  id: string;
  title: string;
  facilitator?: { name: string };
  date: string;
  time: string;
  location: string;
  participants: number;
  reward: number;
  featured?: boolean;
  category?: string;
  distance?: string;
}

interface Facilitator {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  specialties: string[];
  events: number;
  followers: number;
}

const Discover: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'foryou' | 'nearby'>('foryou');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [locationPermission, setLocationPermission] = useState<boolean>(false);
  const tabIndicatorRef = useRef<HTMLDivElement>(null);
  
  const filters = [
    { id: 'all', label: 'All', icon: '🎯' },
    { id: 'today', label: 'Today', icon: '🔥' },
    { id: 'weekend', label: 'Weekend', icon: '🌟' },
    { id: 'classes', label: 'Classes', icon: '💃' },
    { id: 'ecstatic', label: 'Ecstatic', icon: '🌊' },
    { id: 'workshops', label: 'Workshops', icon: '🎭' },
  ];

  const featuredEvents: Event[] = [
    {
      id: '1',
      title: 'Ecstatic Dance Journey',
      facilitator: { name: 'lunalove' },
      date: 'Today',
      time: '7:00 PM',
      location: 'Venice Beach, CA',
      participants: 45,
      reward: 100,
      featured: true
    },
    {
      id: '2',
      title: 'Hip Hop Fundamentals',
      facilitator: { name: 'djmike' },
      date: 'Tomorrow',
      time: '6:00 PM',
      location: 'Downtown Studio, LA',
      participants: 32,
      reward: 75,
      featured: true
    },
    {
      id: '3',
      title: 'Contact Improv Workshop',
      facilitator: { name: 'flowmaster' },
      date: 'Friday',
      time: '8:00 PM',
      location: 'Arts District, LA',
      participants: 28,
      reward: 125,
      featured: true
    },
    {
      id: '4',
      title: 'Sunrise Movement',
      facilitator: { name: 'zenwarrior' },
      date: 'Saturday',
      time: '6:00 AM',
      location: 'Griffith Park, LA',
      participants: 15,
      reward: 50,
      featured: true
    },
    {
      id: '5',
      title: 'Latin Fusion Night',
      facilitator: { name: 'salsaqueen' },
      date: 'Saturday',
      time: '9:00 PM',
      location: 'Hollywood, CA',
      participants: 67,
      reward: 80,
      featured: true
    }
  ];

  const regularEvents: Event[] = [
    {
      id: '6',
      title: 'Contemporary Flow',
      facilitator: { name: 'gracedancer' },
      date: 'Today',
      time: '5:00 PM',
      location: 'West LA',
      participants: 23,
      reward: 60
    },
    {
      id: '7',
      title: 'Breaking Battle',
      facilitator: { name: 'bboycrew' },
      date: 'Friday',
      time: '8:00 PM',
      location: 'Venice',
      participants: 89,
      reward: 150
    },
    {
      id: '8',
      title: 'Yoga Dance Fusion',
      facilitator: { name: 'yogini' },
      date: 'Tomorrow',
      time: '10:00 AM',
      location: 'Santa Monica',
      participants: 34,
      reward: 70
    },
    {
      id: '9',
      title: 'African Dance',
      facilitator: { name: 'rootsrhythm' },
      date: 'Sunday',
      time: '3:00 PM',
      location: 'Culver City',
      participants: 42,
      reward: 90
    }
  ];

  const mockFacilitators: Facilitator[] = [
    {
      id: '1',
      name: 'Sarah Moon',
      avatar: '👸',
      rating: 4.9,
      specialties: ['Ecstatic Dance', 'Contact Improv'],
      events: 47,
      followers: 1234,
    },
    {
      id: '2',
      name: 'Marcus Flow',
      avatar: '🕺',
      rating: 4.8,
      specialties: ['Hip-Hop', 'House'],
      events: 32,
      followers: 892,
    },
    {
      id: '3',
      name: 'Luna Grace',
      avatar: '💃',
      rating: 5.0,
      specialties: ['Contemporary', 'Movement Meditation'],
      events: 28,
      followers: 756,
    },
  ];

  const nearbyEvents = [
    {
      id: 'n1',
      title: 'Sunset Groove Session',
      distance: '0.5 mi',
      time: 'Starting now',
      participants: 23,
      reward: 50,
      location: 'Venice Beach',
      category: 'outdoor',
      facilitator: { name: 'groovemaster' }
    },
    {
      id: 'n2',
      title: 'Morning Flow Yoga',
      distance: '1.2 mi',
      time: 'In 30 min',
      participants: 15,
      reward: 30,
      location: 'Griffith Park',
      category: 'yoga',
      facilitator: { name: 'yogiflow' }
    },
    {
      id: 'n3',
      title: 'Hip Hop Workshop',
      distance: '2.1 mi',
      time: '2:00 PM',
      participants: 45,
      reward: 75,
      location: 'Downtown Studio',
      category: 'workshop',
      facilitator: { name: 'hiphopking' }
    },
  ];
  
  useEffect(() => {
    // Animate tab indicator
    if (tabIndicatorRef.current) {
      tabIndicatorRef.current.style.transform = `translateX(${activeTab === 'foryou' ? '0' : '100%'})`;
    }
  }, [activeTab]);
  
  const handleTabPress = (tab: 'foryou' | 'nearby') => {
    setActiveTab(tab);
  };

  const handleFilterPress = (filterId: string) => {
    setSelectedFilter(filterId);
  };

  const requestLocationPermission = () => {
    // In a real app, this would request actual location permission
    setLocationPermission(true);
  };

  return (
    <div className="discover-screen">
      {/* Header */}
      <div className="discover-header">
        <h1 className="discover-title">Discover</h1>
        <div className="notification-button">
          <span className="notification-icon">🔔</span>
          <div className="notification-dot" />
        </div>
      </div>

      {/* Tab Bar */}
      <div className="tab-container">
        <div className="tab-bar">
          <button
            className={`tab ${activeTab === 'foryou' ? 'active' : ''}`}
            onClick={() => handleTabPress('foryou')}
          >
            FOR YOU
          </button>
          <button
            className={`tab ${activeTab === 'nearby' ? 'active' : ''}`}
            onClick={() => handleTabPress('nearby')}
          >
            NEARBY
          </button>
        </div>
        <div className="tab-indicator-container">
          <div ref={tabIndicatorRef} className="tab-indicator" />
        </div>
      </div>

      {/* Search Bar */}
      <div className="search-container">
        <div className="search-input-container">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder={activeTab === 'foryou' ? "Search events, facilitators..." : "Search nearby events..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery.length > 0 && (
            <button className="clear-search" onClick={() => setSearchQuery('')}>
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Filter Pills */}
      <div className="filters-container">
        <div className="filters-scroll">
          {filters.map((filter) => (
            <button
              key={filter.id}
              className={`filter-chip ${selectedFilter === filter.id ? 'active' : ''}`}
              onClick={() => handleFilterPress(filter.id)}
            >
              <span className="filter-emoji">{filter.icon}</span>
              <span className="filter-text">{filter.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content based on active tab */}
      <div className="discover-content">
        {activeTab === 'foryou' ? (
          <>
            {/* Recommended for You */}
            <div className="section-container">
              <div className="section-header">
                <h2 className="section-title">Recommended for You ✨</h2>
                <p className="section-subtitle">Based on your dance style</p>
              </div>
              
              <div className="events-scroll">
                {featuredEvents.slice(0, 5).map((event) => (
                  <div key={event.id} className="featured-event-card">
                    <div className="event-image-gradient">
                      <span className="event-icon">🎵</span>
                    </div>
                    
                    <div className="event-info">
                      <h3 className="event-title">{event.title}</h3>
                      <p className="event-facilitator">by @{event.facilitator?.name}</p>
                      <p className="event-time">
                        ⏰ {event.time} • 📍 {event.location.split(',')[0]}
                      </p>
                      
                      <div className="event-footer">
                        <div className="event-stats">
                          <span className="event-reward">🪙 +{event.reward} DANZ</span>
                          <span className="event-participants">👥 {event.participants}</span>
                        </div>
                        <div className="event-badge">HOT</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Facilitators */}
            <div className="section-container">
              <div className="section-header">
                <h2 className="section-title">Top Facilitators 👑</h2>
                <p className="section-subtitle">Follow your favorites</p>
              </div>
              
              <div className="facilitators-scroll">
                {mockFacilitators.map((facilitator) => (
                  <div key={facilitator.id} className="facilitator-card">
                    <div className="facilitator-header">
                      <div className="facilitator-avatar-container">
                        <span className="facilitator-avatar">{facilitator.avatar}</span>
                        <button className="add-button">
                          <span>+</span>
                        </button>
                      </div>
                      <div className="facilitator-rating">
                        <span>⭐</span>
                        <span className="rating-text">{facilitator.rating}</span>
                      </div>
                    </div>
                    
                    <h4 className="facilitator-name">{facilitator.name}</h4>
                    <p className="facilitator-specialties">
                      {facilitator.specialties.join(' • ')}
                    </p>
                    
                    <div className="facilitator-stats">
                      <span className="facilitator-stat">{facilitator.events} events</span>
                      <span className="facilitator-stat">•</span>
                      <span className="facilitator-stat">{facilitator.followers} followers</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trending Now */}
            <div className="section-container">
              <div className="section-header">
                <h2 className="section-title">Trending Now 🔥</h2>
                <p className="section-subtitle">Popular in your community</p>
              </div>
              
              <div className="trending-grid">
                {regularEvents.slice(0, 4).map((event) => (
                  <div key={event.id} className="trending-card">
                    <div className="trending-header">
                      <div className="trending-icon">
                        <span>🔥</span>
                      </div>
                      <div className="trending-badge">+{event.reward}</div>
                    </div>
                    
                    <h4 className="trending-title">{event.title}</h4>
                    <p className="trending-details">
                      📅 {event.date} • {event.time}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Map View Placeholder */}
            <div className="map-container">
              <div className="map-gradient">
                <span className="map-icon">📍</span>
                <p className="map-text">
                  {locationPermission ? 'Events near you' : 'Enable location to see nearby events'}
                </p>
                {!locationPermission && (
                  <button className="enable-location-btn" onClick={requestLocationPermission}>
                    Enable Location
                  </button>
                )}
              </div>
            </div>

            {/* Distance Filter */}
            <div className="distance-filter-container">
              <div className="distance-filters">
                {['< 1 mi', '< 5 mi', '< 10 mi', 'Any'].map((distance) => (
                  <button key={distance} className="distance-chip">
                    {distance}
                  </button>
                ))}
              </div>
            </div>

            {/* Nearby Events List */}
            <div className="section-container">
              <div className="section-header">
                <h2 className="section-title">Happening Near You 📍</h2>
                <p className="section-subtitle">Within 5 miles</p>
              </div>
              
              <div className="nearby-list">
                {nearbyEvents.map((event) => (
                  <div key={event.id} className="nearby-event-card">
                    <div className="nearby-event-left">
                      <div className="nearby-event-icon">
                        <span>{event.category === 'yoga' ? '🧘' : '💃'}</span>
                      </div>
                      <div className="nearby-event-info">
                        <h4 className="nearby-event-title">{event.title}</h4>
                        <p className="nearby-event-details">
                          📍 {event.location} • {event.distance}
                        </p>
                        <p className="nearby-event-time">{event.time}</p>
                      </div>
                    </div>
                    
                    <div className="nearby-event-right">
                      <div className="nearby-reward-badge">+{event.reward}</div>
                      <span className="nearby-participants">👥 {event.participants}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Now Section */}
            <div className="section-container">
              <div className="section-header">
                <h2 className="section-title">Live Now 🔴</h2>
                <p className="section-subtitle">Join events in progress</p>
              </div>
              
              <div className="live-scroll">
                {featuredEvents.slice(0, 3).map((event) => (
                  <div key={event.id} className="live-card">
                    <div className="live-indicator">
                      <div className="live-dot" />
                      <span className="live-text">LIVE</span>
                    </div>
                    
                    <div className="live-gradient">
                      <span className="live-icon">👥</span>
                      <p className="live-participants">{event.participants} dancing</p>
                    </div>
                    
                    <div className="live-info">
                      <h4 className="live-title">{event.title}</h4>
                      <p className="live-location">📍 {event.location.split(',')[0]}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Discover;