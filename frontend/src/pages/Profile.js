import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PostCard from '../components/PostCard';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function Profile() {
  const { username } = useParams();
  const { user: me, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ bio: '', username: '' });
  const [saveMsg, setSaveMsg] = useState('');
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/users/${username}`)
      .then(r => {
        setProfile(r.data);
        setEditForm({ bio: r.data.bio || '', username: r.data.username });
        setFollowing(r.data.isFollowing);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [username]);

  const saveProfile = async e => {
    e.preventDefault();
    try {
      const res = await api.put('/users/profile/update', editForm);
      setProfile(p => ({ ...p, ...res.data }));
      updateUser(res.data);
      setEditing(false);
      setSaveMsg('Profile updated!');
      setTimeout(() => setSaveMsg(''), 3000);
    } catch (err) {
      setSaveMsg(err.response?.data?.error || 'Failed to save');
    }
  };

  const toggleFollow = async () => {
    try {
      const res = await api.post(`/users/${profile.id}/follow`);
      setFollowing(res.data.following);
      setProfile(p => ({ ...p, followers: p.followers + (res.data.following ? 1 : -1) }));
    } catch {}
  };

  if (loading) return <><Navbar /><div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" /></div></>;
  if (!profile) return <><Navbar /><p style={{ textAlign: 'center', padding: 40 }}>User not found.</p></>;

  const isMe = me?.username === profile.username;

  return (
    <>
      <Navbar />
      <div style={styles.page}>
        {/* Banner */}
        <div style={styles.banner}>
          <div style={styles.bannerInner}>
            <div style={styles.bigAvatar}>{profile.username?.[0]?.toUpperCase()}</div>
            <div style={styles.profileInfo}>
              <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 28 }}>@{profile.username}</h1>
              <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: 14 }}>{profile.bio || 'No bio yet.'}</p>
              <div style={styles.stats}>
                <span><strong>{profile.posts?.length || 0}</strong> posts</span>
                <span><strong>{profile.followers}</strong> followers</span>
                <span><strong>{profile.following}</strong> following</span>
              </div>
            </div>
            <div>
              {isMe ? (
                <button className="btn btn-ghost" onClick={() => setEditing(v => !v)}>
                  {editing ? 'Cancel' : '✏ Edit Profile'}
                </button>
              ) : (
                <button className={`btn ${following ? 'btn-ghost' : 'btn-primary'}`} onClick={toggleFollow}>
                  {following ? 'Unfollow' : '+ Follow'}
                </button>
              )}
            </div>
          </div>
        </div>

        <div style={styles.content}>
          {/* Edit form */}
          {isMe && editing && (
            <form onSubmit={saveProfile} className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ marginBottom: 16, fontSize: 16 }}>Edit Profile</h3>
              <div style={styles.field}>
                <label style={styles.label}>Username</label>
                <input value={editForm.username} onChange={e => setEditForm(f => ({ ...f, username: e.target.value }))} />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Bio</label>
                <textarea value={editForm.bio} onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))} rows={3} placeholder="Tell the community about yourself..." />
              </div>
              {saveMsg && <p style={{ color: saveMsg.includes('!') ? 'var(--success)' : 'var(--danger)', fontSize: 13, marginBottom: 8 }}>{saveMsg}</p>}
              <button type="submit" className="btn btn-primary">Save Changes</button>
            </form>
          )}
          {saveMsg && !editing && <p className="success-msg" style={{ marginBottom: 16 }}>{saveMsg}</p>}

          {/* Posts */}
          <h2 style={{ fontFamily: 'Playfair Display, serif', marginBottom: 16, fontSize: 20 }}>
            {isMe ? 'Your Posts' : `Posts by @${profile.username}`}
          </h2>
          {profile.posts?.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No posts yet.</div>
          ) : (
            profile.posts?.map(p => (
              <PostCard key={p.id} post={{ ...p, username: profile.username, avatar: profile.avatar }}
                onDelete={id => setProfile(pr => ({ ...pr, posts: pr.posts.filter(x => x.id !== id) }))} />
            ))
          )}
        </div>
      </div>
    </>
  );
}

const styles = {
  page: { maxWidth: 760, margin: '0 auto', padding: '0 0 40px' },
  banner: {
    background: 'linear-gradient(135deg, #1e1710 0%, var(--surface) 100%)',
    borderBottom: '1px solid var(--border)',
    padding: '32px 24px',
    marginBottom: 24,
  },
  bannerInner: { maxWidth: 720, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' },
  bigAvatar: {
    width: 72, height: 72, borderRadius: '50%',
    background: 'var(--accent)', color: '#1a1510',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'Playfair Display, serif', fontWeight: 900, fontSize: 30, flexShrink: 0,
  },
  profileInfo: { flex: 1 },
  stats: { display: 'flex', gap: 20, marginTop: 10, fontSize: 13, color: 'var(--text-muted)' },
  content: { padding: '0 24px' },
  field: { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 },
  label: { fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 },
};
