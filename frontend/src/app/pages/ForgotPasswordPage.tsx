import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { authApi } from '../../api/auth.api';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
    } catch { } finally {
      setLoading(false);
      setSent(true); // Always show success to avoid email enumeration
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0A0A0A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: 400, padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', marginBottom: 8 }}>AlgoForge</div>
          <div style={{ color: '#A0A0A0', fontSize: 15 }}>Reset your password</div>
        </div>
        {sent ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>📧</div>
            <h3 style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Check your inbox</h3>
            <p style={{ color: '#A0A0A0', fontSize: 14, lineHeight: 1.6 }}>If an account exists for <strong style={{ color: '#FFFFFF' }}>{email}</strong>, we've sent a reset link.</p>
            <Link to="/login" style={{ display: 'inline-block', marginTop: 24, color: '#A0A0A0', fontSize: 14, textDecoration: 'none' }}>← Back to sign in</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ color: '#A0A0A0', fontSize: 14, lineHeight: 1.6, marginBottom: 4 }}>Enter the email address associated with your account and we'll send you a link to reset your password.</p>
            <div>
              <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                style={{ width: '100%', height: 44, padding: '0 14px', background: '#111111', border: '1px solid #262626', borderRadius: 10, color: '#FFFFFF', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <button type="submit" disabled={loading}
              style={{ height: 44, background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {loading && <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />}
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
            <Link to="/login" style={{ textAlign: 'center', color: '#606060', fontSize: 14, textDecoration: 'none' }}>← Back to sign in</Link>
          </form>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
