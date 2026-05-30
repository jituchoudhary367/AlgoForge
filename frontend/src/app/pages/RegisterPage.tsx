import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { authApi } from '../../api/auth.api';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', '#FF4545', '#FFA500', '#4CAF50', '#00C853'];
  return { score, label: labels[score] || '', color: colors[score] || '' };
}

export function RegisterPage() {
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const handleOAuth = (provider: 'google' | 'github') => {
    window.location.href = `${API_URL}/api/auth/${provider}`;
  };

  const strength = getPasswordStrength(form.password);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.username.trim()) e.username = 'Username is required';
    if (!/^[a-z0-9_]+$/.test(form.username)) e.username = 'Only lowercase letters, numbers, underscores';
    if (!form.email.includes('@')) e.email = 'Valid email required';
    if (form.password.length < 8) e.password = 'Minimum 8 characters';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await authApi.register(form);
      setDone(true);
      toast.success('Account created! Check your email.');
    } catch (err: unknown) {
      const msg = (err as any)?.response?.data?.error?.message || (err as any)?.response?.data?.message || 'Registration failed';
      setErrors({ general: msg });
    } finally { setLoading(false); }
  };

  if (done) {
    return (
      <div style={{ minHeight: '100vh', background: '#0A0A0A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'DM Sans, sans-serif' }}>
        <div style={{ textAlign: 'center', maxWidth: 400, padding: '0 24px' }}>
          <div style={{ width: 60, height: 60, borderRadius: '50%', background: '#0A2A0A', border: '1px solid #2A5A2A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: 28 }}>✉️</div>
          <h2 style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 600, marginBottom: 12 }}>Check your email</h2>
          <p style={{ color: '#A0A0A0', fontSize: 14, lineHeight: 1.6 }}>We sent a verification link to <strong style={{ color: '#FFFFFF' }}>{form.email}</strong>. Click the link to activate your account.</p>
          <Link to="/login" style={{ display: 'inline-block', marginTop: 28, color: '#FFFFFF', fontSize: 14, textDecoration: 'none', background: '#111111', border: '1px solid #262626', padding: '10px 20px', borderRadius: 10 }}>Back to sign in</Link>
        </div>
      </div>
    );
  }

  const field = (key: keyof typeof form, label: string, type = 'text', placeholder = '') => (
    <div>
      <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>{label}</label>
      <input type={type} value={form[key]} placeholder={placeholder}
        onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
        style={{ width: '100%', height: 44, padding: '0 14px', background: '#111111', border: `1px solid ${errors[key] ? '#5C1A1A' : '#262626'}`, borderRadius: 10, color: '#FFFFFF', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
      />
      {errors[key] && <div style={{ color: '#FF6B6B', fontSize: 12, marginTop: 4 }}>{errors[key]}</div>}
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#0A0A0A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'DM Sans, sans-serif', padding: '40px 0' }}>
      <div style={{ width: '100%', maxWidth: 400, padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', marginBottom: 8 }}>AlgoForge</div>
          <div style={{ color: '#A0A0A0', fontSize: 15 }}>Create your account</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
          {/* Google */}
          <button
            onClick={() => handleOAuth('google')}
            style={{
              height: 46, border: '1px solid #262626', borderRadius: 10,
              background: '#111111', color: '#FFFFFF', fontSize: 14, fontWeight: 500,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 10, transition: 'background 0.2s, border-color 0.2s',
            }}
            onMouseOver={e => { e.currentTarget.style.background = '#181818'; e.currentTarget.style.borderColor = '#404040'; }}
            onMouseOut={e => { e.currentTarget.style.background = '#111111'; e.currentTarget.style.borderColor = '#262626'; }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          {/* GitHub */}
          <button
            onClick={() => handleOAuth('github')}
            style={{
              height: 46, border: '1px solid #262626', borderRadius: 10,
              background: '#111111', color: '#FFFFFF', fontSize: 14, fontWeight: 500,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 10, transition: 'background 0.2s, border-color 0.2s',
            }}
            onMouseOver={e => { e.currentTarget.style.background = '#181818'; e.currentTarget.style.borderColor = '#404040'; }}
            onMouseOut={e => { e.currentTarget.style.background = '#111111'; e.currentTarget.style.borderColor = '#262626'; }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#FFFFFF">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
            Continue with GitHub
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <div style={{ flex: 1, height: 1, background: '#1A1A1A' }} />
          <span style={{ color: '#404040', fontSize: 12 }}>or continue with email</span>
          <div style={{ flex: 1, height: 1, background: '#1A1A1A' }} />
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {errors.general && <div style={{ background: '#1A0A0A', border: '1px solid #5C1A1A', borderRadius: 8, padding: '10px 14px', color: '#FF6B6B', fontSize: 13 }}>{errors.general}</div>}
          {field('name', 'Full name', 'text', 'Alex Chen')}
          {field('username', 'Username', 'text', 'alex_chen')}
          {field('email', 'Email', 'email', 'you@example.com')}
          <div>
            <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input type={showPass ? 'text' : 'password'} value={form.password} placeholder="Min. 8 characters"
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                style={{ width: '100%', height: 44, padding: '0 42px 0 14px', background: '#111111', border: `1px solid ${errors.password ? '#5C1A1A' : '#262626'}`, borderRadius: 10, color: '#FFFFFF', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#606060', display: 'flex' }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {form.password && (
              <div style={{ marginTop: 8 }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= strength.score ? strength.color : '#262626', transition: 'background 0.3s' }} />
                  ))}
                </div>
                <div style={{ fontSize: 12, color: strength.color }}>{strength.label}</div>
              </div>
            )}
            {errors.password && <div style={{ color: '#FF6B6B', fontSize: 12, marginTop: 4 }}>{errors.password}</div>}
          </div>
          <button type="submit" disabled={loading}
            style={{ height: 44, background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {loading && <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />}
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: 24, color: '#606060', fontSize: 14 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#FFFFFF', textDecoration: 'none', fontWeight: 500 }}>Sign in</Link>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } input::placeholder { color: #404040; }`}</style>
    </div>
  );
}
