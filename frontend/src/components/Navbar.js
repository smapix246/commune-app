import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);

  const handleSearch = async e => {
    const q = e.target.value;
    setSearch(q);
    if (q.length < 2) return setResults([]);
    try {
      const res = await api.get(`/users?q=${q}`);
      setResults(res.data);
    } catch {}
  };

  const doLogout = () => { logout(); navigate('/login'); };

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        <Link to="/feed" style={styles.logo}>◈ Commune</Link>

        <div style={styles.searchWrap}>
          <input
            value={search}
            onChange={handleSearch}
            onFocus={() => setShowSearch(true)}
            onBlur={() => setTimeout(() => setShowSearch(false), 200)}
            placeholder="Search users..."
            style={styles.searchInput}
          />
          {showSearch && results.length > 0 && (
            <div style={styles.dropdown}>
              {results.map(u => (
                <Link key={u.id} to={`/profile/${u.username}`} style={styles.dropdownItem}
                  onClick={() => { setSearch(''); setResults([]); }}>
                  <span style={styles.dropAvatar}>{u.username?.[0]?.toUpperCase()}</span>
                  @{u.username}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div style={styles.actions}>
          <Link to="/feed" style={styles.navLink}>Feed</Link>
          <Link to={`/profile/${user?.username}`} style={styles.navLink}>Profile</Link>
          <button onClick={doLogout} className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: 13 }}>Sign out</button>
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    position: 'sticky', top: 0, zIndex: 100,
    background: 'rgba(15,14,13,0.92)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid var(--border)',
  },
  inner: {
    maxWidth: 900, margin: '0 auto', padding: '0 20px',
    height: 60, display: 'flex', alignItems: 'center', gap: 20,
  },
  logo: {
    fontFamily: 'Playfair Display, serif', fontSize: 20,
    color: 'var(--accent)', letterSpacing: '0.04em', flexShrink: 0,
  },
  searchWrap: { flex: 1, position: 'relative', maxWidth: 280 },
  searchInput: { padding: '7px 12px', fontSize: 13, borderRadius: 20 },
  dropdown: {
    position: 'absolute', top: '110%', left: 0, right: 0,
    background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: 8, overflow: 'hidden', zIndex: 200,
  },
  dropdownItem: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '10px 14px', color: 'var(--text)', fontSize: 13,
    transition: 'background 0.15s',
  },
  dropAvatar: {
    width: 26, height: 26, borderRadius: '50%',
    background: 'var(--accent)', color: '#1a1510',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, fontWeight: 700,
  },
  actions: { display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 },
  navLink: { color: 'var(--text-muted)', fontSize: 14, fontWeight: 500, transition: 'color 0.2s' },
};
