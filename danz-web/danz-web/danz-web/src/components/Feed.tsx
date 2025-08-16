import React, { useState } from 'react';
import './Feed.css';

interface FeedPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  mediaType?: 'image' | 'video';
  likes: number;
  comments: number;
  isLiked: boolean;
  timestamp: Date;
  tags?: string[];
  eventName?: string;
  location?: string;
}

const Feed: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'feed' | 'bonds'>('feed');
  const [refreshing, setRefreshing] = useState(false);

  // Mock feed posts
  const mockFeedPosts: FeedPost[] = [
    {
      id: '1',
      userId: '1',
      userName: 'DanceQueen92',
      userAvatar: '👸',
      content: 'Just had the most amazing ecstatic dance session! The energy was incredible 🌊✨ #EcstaticDance #FlowState',
      mediaType: 'video',
      likes: 47,
      comments: 12,
      isLiked: false,
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      tags: ['@FlowMaster', '@Luna Grace'],
      eventName: 'Sunset Flow Session',
      location: 'Venice Beach',
    },
    {
      id: '2',
      userId: '2',
      userName: 'FlowMaster',
      userAvatar: '🕺',
      content: "Teaching my first hip-hop workshop tomorrow! Who's ready to get funky? 🎤🔥",
      mediaType: 'image',
      likes: 89,
      comments: 23,
      isLiked: true,
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      eventName: 'Hip-Hop Fundamentals',
      location: 'Downtown Studio',
    },
    {
      id: '3',
      userId: '3',
      userName: 'RhythmRider',
      userAvatar: '💃',
      content: 'Movement is medicine 💊✨ Grateful for this community that celebrates expression in all its forms!',
      likes: 156,
      comments: 34,
      isLiked: false,
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
      tags: ['@everyone'],
    },
  ];

  const [posts, setPosts] = useState(mockFeedPosts);

  const getTimeAgo = (timestamp: Date): string => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours === 1) return '1 hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return '1 day ago';
    return `${diffInDays} days ago`;
  };

  const handleLike = (postId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          isLiked: !post.isLiked,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1
        };
      }
      return post;
    }));
  };

  const handleComment = (postId: string) => {
    alert('Comment feature coming soon!');
  };

  const handleShare = (post: FeedPost) => {
    alert(`Share ${post.userName}'s post`);
  };

  const renderPost = (post: FeedPost) => {
    const timeAgo = getTimeAgo(post.timestamp);
    
    return (
      <div key={post.id} className="post-container">
        <div className="post-header">
          <div className="user-info">
            <div className="user-avatar">
              <span className="user-avatar-text">{post.userAvatar}</span>
            </div>
            <div className="user-details">
              <div className="user-name">{post.userName}</div>
              <div className="post-time">{timeAgo}</div>
              {post.location && (
                <div className="post-location">📍 {post.location}</div>
              )}
            </div>
          </div>
          <button className="more-button">⋯</button>
        </div>

        {post.eventName && (
          <div className="event-tag">
            <span className="event-icon">📅</span>
            <span className="event-tag-text">at {post.eventName}</span>
          </div>
        )}

        <div className="post-content">
          {post.content.split(/(@\w+)/).map((part, index) => (
            part.startsWith('@') ? (
              <span key={index} className="tag-text">{part}</span>
            ) : (
              <span key={index}>{part}</span>
            )
          ))}
        </div>

        {post.mediaType && (
          <div className="media-container">
            <div className="media-placeholder">
              <span className="media-icon">
                {post.mediaType === 'video' ? '▶️' : '🖼️'}
              </span>
              <span className="media-text">
                {post.mediaType === 'video' ? 'Dance Video' : 'Photo'}
              </span>
            </div>
          </div>
        )}

        <div className="post-actions">
          <button
            className={`action-button ${post.isLiked ? 'liked' : ''}`}
            onClick={() => handleLike(post.id)}
          >
            <span className="action-icon">{post.isLiked ? '❤️' : '🤍'}</span>
            <span className="action-text">{post.likes}</span>
          </button>

          <button
            className="action-button"
            onClick={() => handleComment(post.id)}
          >
            <span className="action-icon">💬</span>
            <span className="action-text">{post.comments}</span>
          </button>

          <button
            className="action-button"
            onClick={() => handleShare(post)}
          >
            <span className="action-icon">📤</span>
            <span className="action-text">Share</span>
          </button>

          <div className="spacer"></div>

          <button className="save-button">
            <span className="save-icon">🔖</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="feed">
      <div className="feed-header">
        <h1 className="feed-title">Community</h1>
        <p className="feed-subtitle">Share your dance journey</p>
      </div>
      
      <div className="tab-header">
        <button
          className={`tab ${selectedTab === 'feed' ? 'active' : ''}`}
          onClick={() => setSelectedTab('feed')}
        >
          💬 Feed
        </button>
        <button
          className={`tab ${selectedTab === 'bonds' ? 'active' : ''}`}
          onClick={() => setSelectedTab('bonds')}
        >
          🤝 Bonds (0)
        </button>
      </div>
      
      <div className="feed-content">
        {selectedTab === 'feed' ? (
          <>
            <div className="create-post-container">
              <div className="create-post-avatar">
                <span className="create-post-avatar-text">D</span>
              </div>
              <div className="create-post-input">
                <span className="create-post-placeholder">Share your dance journey...</span>
              </div>
              <button className="create-post-button">
                <span>➕</span>
              </button>
            </div>

            {posts.map(renderPost)}
          </>
        ) : (
          <div className="empty-bonds">
            <span className="empty-bonds-icon">💕</span>
            <h2 className="empty-bonds-title">No Dance Bonds Yet</h2>
            <p className="empty-bonds-text">
              Tag other dancers in your posts to create meaningful connections!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Feed;