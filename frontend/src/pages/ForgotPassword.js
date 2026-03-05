import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState('request'); // request | reset
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const requestReset = async e => {
    e.preventDefault();
    setError(''); setMsg('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMsg(res.data.message);
      if (res.data.resetToken) {
        setToken(res.data.resetToken);
        setMsg(`${res.data.message}. Token: ${res.data.resetToken} (dev only)`);
      }
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const doReset = async e => {
    e.preventDefault();
    setError(''); setMsg('');
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', { token, newPassword });
      setMsg(res.data.message + ' You can now sign in.');
      setStep('done');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card} className="fade-in">
        <div style={styles.logo}>◈ Commune</div>
        <h2 style={styles.title}>Reset Password</h2>

        {step === 'request' && (
          <form onSubmit={requestReset} style={styles.form}>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Enter your email and we'll send a reset link.</p>
            <div style={styles.field}>
              <label style={styles.label}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            {error && <p className="error-msg">{error}</p>}
            {msg && <p className="success-msg">{msg}</p>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? '...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={doReset} style={styles.form}>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{msg}</p>
            <div style={styles.field}>
              <label style={styles.label}>Reset Token</label>
              <input value={token} onChange={e => setToken(e.target.value)} placeholder="Paste token from email" required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>New Password</label>
              <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min 6 characters" required />
            </div>
            {error && <p className="error-msg">{error}</p>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? '...' : 'Reset Password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div>
            <p className="success-msg" style={{ fontSize: 15, marginBottom: 20 }}>{msg}</p>
            <Link to="/login" className="btn btn-primary" style={{ display: 'block', textAlign: 'center', padding: '10px 20px', borderRadius: 8 }}>Back to Login</Link>
          </div>
        )}

        {step !== 'done' && (
          <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-muted)', fontSize: 13 }}>
            <Link to="/login">← Back to login</Link>
          </p>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    background: 'radial-gradient(ellipse at 50% 50%, #101520 0%, #0f0e0d 70%)',
  },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '40px 36px', width: '100%', maxWidth: 420 },
  logo: { fontFamily: 'Playfair Display, serif', fontSize: 22, color: 'var(--accent)', marginBottom: 28 },
  title: { fontSize: 26, marginBottom: 24 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 },
};
