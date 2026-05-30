import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { authApi } from '../../api/auth.api';
import { useAuthStore } from '../../store/authStore';

const ML_LEVELS = [
  { value: 'beginner', label: 'Beginner', desc: 'New to machine learning' },
  { value: 'intermediate', label: 'Intermediate', desc: 'Familiar with core concepts' },
  { value: 'advanced', label: 'Advanced', desc: 'Research or professional experience' },
];

const DOMAINS = [
  'Computer Vision', 'NLP', 'Tabular', 'Reinforcement Learning', 'Time Series',
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const [step, setStep] = useState(1);
  const [mlLevel, setMlLevel] = useState('');
  const [domains, setDomains] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleDomain = (d: string) =>
    setDomains(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);

  const handleSubmit = async () => {
    if (!mlLevel) return;
    setLoading(true);
    try {
      const res = await authApi.completeOnboarding({ ml_level: mlLevel, domains_of_interest: domains });
      const user = res.data.data?.user ?? res.data.user ?? res.data;
      if (user) setUser({ ...user, onboardingComplete: true });
      navigate('/dashboard');
    } catch { navigate('/dashboard'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0A0A0A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: 520, padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', marginBottom: 8 }}>Welcome to AlgoForge</div>
          <div style={{ color: '#A0A0A0', fontSize: 15 }}>Let's personalize your experience — Step {step} of 2</div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
            {[1, 2].map(s => (
              <div key={s} style={{ width: 40, height: 4, borderRadius: 2, background: s <= step ? '#FFFFFF' : '#262626', transition: 'background 0.3s' }} />
            ))}
          </div>
        </div>

        {step === 1 && (
          <div>
            <h3 style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 600, marginBottom: 6, textAlign: 'center' }}>What's your ML experience level?</h3>
            <p style={{ color: '#606060', fontSize: 14, textAlign: 'center', marginBottom: 24 }}>This helps us tailor content and suggestions</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {ML_LEVELS.map(l => (
                <button key={l.value} onClick={() => setMlLevel(l.value)}
                  style={{ padding: 20, border: `1px solid ${mlLevel === l.value ? '#FFFFFF' : '#262626'}`, borderRadius: 12, background: mlLevel === l.value ? '#1A1A1A' : 'transparent', textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s' }}>
                  <div style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{l.label}</div>
                  <div style={{ color: '#606060', fontSize: 13 }}>{l.desc}</div>
                </button>
              ))}
            </div>
            <button onClick={() => setStep(2)} disabled={!mlLevel}
              style={{ width: '100%', height: 44, marginTop: 24, background: mlLevel ? '#FFFFFF' : '#1A1A1A', color: mlLevel ? '#000000' : '#404040', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: mlLevel ? 'pointer' : 'not-allowed', transition: 'all 0.2s' }}>
              Continue →
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h3 style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 600, marginBottom: 6, textAlign: 'center' }}>What are your domains of interest?</h3>
            <p style={{ color: '#606060', fontSize: 14, textAlign: 'center', marginBottom: 24 }}>Select all that apply (optional)</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
              {DOMAINS.map(d => (
                <button key={d} onClick={() => toggleDomain(d)}
                  style={{ padding: '10px 20px', border: `1px solid ${domains.includes(d) ? '#FFFFFF' : '#262626'}`, borderRadius: 24, background: domains.includes(d) ? '#1A1A1A' : 'transparent', color: domains.includes(d) ? '#FFFFFF' : '#A0A0A0', fontSize: 14, cursor: 'pointer', transition: 'all 0.2s' }}>
                  {d}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
              <button onClick={() => setStep(1)} style={{ flex: 1, height: 44, border: '1px solid #262626', borderRadius: 10, background: 'transparent', color: '#FFFFFF', fontSize: 14, cursor: 'pointer' }}>← Back</button>
              <button onClick={handleSubmit} disabled={loading}
                style={{ flex: 2, height: 44, background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                {loading && <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />}
                {loading ? 'Setting up...' : 'Get started'}
              </button>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
