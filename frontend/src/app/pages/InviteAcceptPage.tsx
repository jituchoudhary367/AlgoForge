import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, UserCheck } from 'lucide-react';
import { collaboratorsApi } from '../../api/collaborators.api';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

export function InviteAcceptPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const [invite, setInvite] = useState<{ projectName: string; invitedBy: string; role: string; projectSlug: string } | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [acting, setActing] = useState(false);

  useEffect(() => {
    if (!token) { setStatus('error'); return; }
    collaboratorsApi.getInvite(token)
      .then(res => { setInvite(res.data.data ?? res.data); setStatus('ready'); })
      .catch(() => setStatus('error'));
  }, [token]);

  const handleAccept = async () => {
    setActing(true);
    try {
      await collaboratorsApi.acceptInvite(token!);
      toast.success('Invite accepted!');
      navigate(`/projects/${invite?.projectSlug}`);
    } catch { toast.error('Failed to accept invite'); } finally { setActing(false); }
  };

  const handleDecline = async () => {
    setActing(true);
    try {
      await collaboratorsApi.rejectInvite(token!);
      toast('Invite declined');
      navigate('/dashboard');
    } catch { navigate('/dashboard'); } finally { setActing(false); }
  };

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', background: '#0A0A0A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'DM Sans, sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#A0A0A0' }}>Please sign in to accept this invite.</p>
          <button onClick={() => navigate('/login')} style={{ marginTop: 16, padding: '10px 24px', background: '#FFFFFF', color: '#000', border: 'none', borderRadius: 10, fontWeight: 600, cursor: 'pointer' }}>Sign in</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0A0A0A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: 440, padding: '0 24px', textAlign: 'center' }}>
        {status === 'loading' && <Loader2 size={36} style={{ color: '#FFFFFF', margin: '0 auto', animation: 'spin 0.8s linear infinite' }} />}
        {status === 'error' && <div style={{ color: '#FF6B6B' }}>This invite link is invalid or has expired.</div>}
        {status === 'ready' && invite && (
          <>
            <UserCheck size={48} style={{ color: '#FFFFFF', margin: '0 auto 20px' }} />
            <h2 style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 700, marginBottom: 8 }}>You've been invited</h2>
            <p style={{ color: '#A0A0A0', fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>
              <strong style={{ color: '#FFFFFF' }}>{invite.invitedBy}</strong> invited you to collaborate on{' '}
              <strong style={{ color: '#FFFFFF' }}>{invite.projectName}</strong> as a{' '}
              <span style={{ color: '#FFFFFF', background: '#1A1A1A', border: '1px solid #303030', padding: '2px 8px', borderRadius: 6, fontSize: 13 }}>{invite.role}</span>
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button onClick={handleDecline} disabled={acting}
                style={{ padding: '10px 24px', border: '1px solid #262626', borderRadius: 10, background: 'transparent', color: '#FFFFFF', fontSize: 14, cursor: 'pointer' }}>
                Decline
              </button>
              <button onClick={handleAccept} disabled={acting}
                style={{ padding: '10px 28px', background: '#FFFFFF', color: '#000', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                {acting && <Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} />}
                Accept invite
              </button>
            </div>
          </>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
