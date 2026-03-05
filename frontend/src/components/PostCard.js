import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const timeAgo = date => {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s/60)}m`;
  if (s < 86400) return `${Math.floor(s/3600)}h`;
  return `${Math.floor(s/86400)}d`;
};

export default function PostCard({ post, onDelete, onUpdate }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(!!post.liked_by_me);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState('');
  const [commentsCount, setCommentsCount] = useState(post.comments_count);
  const [loadingComments, setLoadingComments] = useState(false);

  const avatarStyle = (color, size = 38) => ({
    width: size, height: size, borderRadius: '50%',
    background: color || '#555',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'Playfair Display, serif',
    fontWeight: 700, fontSize: size * 0.38,
    color: '#1a1510', flexShrink: 0,
  });

  const toggleLike = async () => {
    try {
      const res = await api.post(`/posts/${post.id}/like`);
      setLiked(res.data.liked);
      setLikesCount(res.data.likes_count);
    } catch {}
  };

  const loadComments = async () => {
    if (!showComments) {
      setLoadingComments(true);
      try {
        const res = await api.get(`/posts/${post.id}/comments`);
        setComments(res.data);
      } catch {}
      setLoadingComments(false);
    }
    setShowComments(v => !v);
  };

  const addComment = async e => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const res = await api.post(`/posts/${post.id}/comments`, { content: comment });
      setComments(c => [...c, res.data]);
      setCommentsCount(n => n + 1);
      setComment('');
    } catch {}
  };

  const deletePost = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post.id}`);
      onDelete?.(post.id);
    } catch {}
  };

  return (
    <div style={styles.card} className="fade-in">
      <div style={styles.header}>
        <Link to={`/profile/${post.username}`} style={styles.userLink}>
          <div style={avatarStyle(post.avatar)}>
            {post.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <div style={styles.username}>@{post.username}</div>
            <div style={styles.time}>{timeAgo(post.created_at)} ago</div>
          </div>
        </Link>
        {user?.id === post.user_id && (
          <button onClick={deletePost} className="btn btn-danger" style={{ padding: '4px 10px', fontSize: 12 }}>✕</button>
        )}
      </div>

      <p style={styles.content}>{post.content}</p>

      <div style={styles.actions}>
        <button onClick={toggleLike} style={{ ...styles.actionBtn, color: liked ? '#e06c6c' : 'var(--text-muted)' }}>
          {liked ? '♥' : '♡'} <span>{likesCount}</span>
        </button>
        <button onClick={loadComments} style={{ ...styles.actionBtn, color: showComments ? 'var(--accent)' : 'var(--text-muted)' }}>
          💬 <span>{commentsCount}</span>
        </button>
      </div>

      {showComments && (
        <div style={styles.commentsSection}>
          {loadingComments ? <div className="spinner" /> : (
            <>
              {comments.map(c => (
                <div key={c.id} style={styles.comment}>
                  <div style={avatarStyle(c.avatar, 28)}>{c.username?.[0]?.toUpperCase()}</div>
                  <div>
                    <span style={styles.commentUser}>@{c.username}</span>
                    <span style={styles.commentText}> {c.content}</span>
                  </div>
                </div>
              ))}
              <form onSubmit={addComment} style={styles.commentForm}>
                <input value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a comment..." style={{ flex: 1, padding: '8px 12px', fontSize: 13 }} />
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 14px', fontSize: 13 }}>Post</button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: '18px 20px',
    marginBottom: 16,
    transition: 'border-color 0.2s',
  },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  userLink: { display: 'flex', alignItems: 'center', gap: 10, color: 'inherit', textDecoration: 'none' },
  username: { fontWeight: 600, fontSize: 14 },
  time: { color: 'var(--text-muted)', fontSize: 12 },
  content: { lineHeight: 1.65, fontSize: 15, marginBottom: 14, whiteSpace: 'pre-wrap', wordBreak: 'break-word' },
  actions: { display: 'flex', gap: 16, borderTop: '1px solid var(--border)', paddingTop: 12 },
  actionBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'DM Sans, sans-serif', transition: 'color 0.2s' },
  commentsSection: { marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--border)', paddingTop: 14 },
  comment: { display: 'flex', alignItems: 'flex-start', gap: 8 },
  commentUser: { fontWeight: 600, fontSize: 13, color: 'var(--accent)' },
  commentText: { fontSize: 13, color: 'var(--text)' },
  commentForm: { display: 'flex', gap: 8, marginTop: 4 },
};
