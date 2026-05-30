import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { authApi } from '../../api/auth.api';

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    if (!token) { setStatus('error'); setErrorMsg('No verification token found.'); return; }
    authApi.verifyEmail(token)
      .then(() => {
        setStatus('success');
        setTimeout(() => navigate('/onboarding'), 2500);
      })
      .catch(err => {
        setStatus('error');
        setErrorMsg(err?.response?.data?.message || 'Verification link is invalid or expired.');
      });
  }, [token]);

  const handleResend = async () => {
    if (!resendEmail) return;
    setResending(true);
    try {
      await authApi.resendVerification(resendEmail);
      setResent(true);
    } catch { } finally { setResending(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0A0A0A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ textAlign: 'center', maxWidth: 400, padding: '0 24px' }}>
        {status === 'loading' && (
          <>
            <Loader2 size={40} style={{ color: '#FFFFFF', margin: '0 auto 20px', animation: 'spin 0.8s linear infinite' }} />
            <p style={{ color: '#A0A0A0' }}>Verifying your email...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircle size={48} style={{ color: '#4CAF50', margin: '0 auto 20px' }} />
            <h2 style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 600, marginBottom: 12 }}>Email verified!</h2>
            <p style={{ color: '#A0A0A0' }}>Redirecting to onboarding...</p>
          </>
        )}
        {status === 'error' && (
          <>
            <XCircle size={48} style={{ color: '#FF4545', margin: '0 auto 20px' }} />
            <h2 style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 600, marginBottom: 12 }}>Verification failed</h2>
            <p style={{ color: '#A0A0A0', marginBottom: 28 }}>{errorMsg}</p>
            {!resent ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <input type="email" value={resendEmail} onChange={e => setResendEmail(e.target.value)}
                  placeholder="Enter your email to resend"
                  style={{ height: 44, padding: '0 14px', background: '#111111', border: '1px solid #262626', borderRadius: 10, color: '#FFFFFF', fontSize: 14, outline: 'none' }}
                />
                <button onClick={handleResend} disabled={resending}
                  style={{ height: 44, background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                  {resending ? 'Sending...' : 'Resend verification email'}
                </button>
              </div>
            ) : (
              <p style={{ color: '#4CAF50' }}>Sent! Check your inbox.</p>
            )}
          </>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
