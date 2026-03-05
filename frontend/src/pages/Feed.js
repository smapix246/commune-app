import React, { useState, useEffect } from 'react';
import PostCard from '../components/PostCard';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/posts').then(r => setPosts(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const createPost = async e => {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true); setError('');
    try {
      const res = await api.post('/posts', { content });
      setPosts(p => [res.data, ...p]);
      setContent('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post');
    } finally {
      setPosting(false);
    }
  };

  return (
    <>
      <Navbar />
      <div style={styles.page}>
        <div style={styles.main}>
          {/* Compose */}
          <div style={styles.compose} className="card">
            <div style={styles.composeHeader}>
              <div style={styles.avatar}>{user?.username?.[0]?.toUpperCase()}</div>
              <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>What's on your mind, @{user?.username}?</span>
            </div>
            <form onSubmit={createPost}>
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Share something with the community..."
                style={{ marginBottom: 10 }}
                rows={3}
              />
              {error && <p className="error-msg" style={{ marginBottom: 8 }}>{error}</p>}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={posting || !content.trim()}>
                  {posting ? 'Posting...' : 'Post'}
                </button>
              </div>
            </form>
          </div>

          {/* Posts */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" /></div>
          ) : posts.length === 0 ? (
            <div style={styles.empty}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>◈</div>
              <p>No posts yet. Be the first to share something!</p>
            </div>
          ) : (
            posts.map(p => (
              <PostCard key={p.id} post={p} onDelete={id => setPosts(ps => ps.filter(x => x.id !== id))} />
            ))
          )}
        </div>

        {/* Sidebar */}
        <aside style={styles.sidebar}>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 12, fontSize: 16 }}>Your Profile</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ ...styles.avatar, width: 44, height: 44, fontSize: 18 }}>{user?.username?.[0]?.toUpperCase()}</div>
              <div>
                <div style={{ fontWeight: 600 }}>@{user?.username}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user?.email}</div>
              </div>
            </div>
            {user?.bio && <p style={{ marginTop: 10, fontSize: 13, color: 'var(--text-muted)' }}>{user.bio}</p>}
          </div>
          <div className="card" style={{ background: 'linear-gradient(135deg, #2a1f10, var(--surface))' }}>
            <h3 style={{ fontSize: 14, marginBottom: 8 }}>◈ Commune</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
              A warm space for ideas, stories, and connections. Share openly, engage kindly.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

const styles = {
  page: {
    maxWidth: 900, margin: '0 auto', padding: '30px 20px',
    display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24,
  },
  main: {},
  compose: { marginBottom: 20 },
  composeHeader: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 },
  avatar: {
    width: 38, height: 38, borderRadius: '50%',
    background: 'var(--accent)', color: '#1a1510',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'Playfair Display, serif', fontWeight: 700, fontSize: 16, flexShrink: 0,
  },
  empty: {
    textAlign: 'center', padding: '60px 20px',
    color: 'var(--text-muted)',
  },
  sidebar: {},
  '@media (max-width: 700px)': {
    page: { gridTemplateColumns: '1fr' },
    sidebar: { display: 'none' },
  },
};
