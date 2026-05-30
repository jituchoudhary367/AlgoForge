import { useNavigate, Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, GitFork, Users, FlaskConical,
  Zap, Code2, BarChart3, Shield, ChevronRight,
  Star, Terminal, BookOpen
} from 'lucide-react';

const NOISE = `data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E`;

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #060608;
    --surface: #0e0e10;
    --surface2: #141417;
    --border: rgba(255,255,255,0.07);
    --border-hover: rgba(255,255,255,0.14);
    --text: #f0eff2;
    --muted: #6b6a72;
    --subtle: #3a3940;
    --accent: #ffffff;
    --font-display: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-body); }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes gridScroll {
    from { transform: translateY(0); }
    to   { transform: translateY(-50%); }
  }
  @keyframes pulse {
    0%, 100% { opacity: 0.4; transform: scale(1); }
    50%       { opacity: 0.7; transform: scale(1.04); }
  }
  @keyframes beam {
    from { opacity: 0; transform: scaleX(0); }
    to   { opacity: 1; transform: scaleX(1); }
  }

  .hero-animate-1 { animation: fadeUp 0.8s cubic-bezier(.22,.68,0,1.2) 0.1s both; }
  .hero-animate-2 { animation: fadeUp 0.8s cubic-bezier(.22,.68,0,1.2) 0.25s both; }
  .hero-animate-3 { animation: fadeUp 0.8s cubic-bezier(.22,.68,0,1.2) 0.4s both; }
  .hero-animate-4 { animation: fadeUp 0.8s cubic-bezier(.22,.68,0,1.2) 0.55s both; }

  .nav-link {
    color: var(--muted);
    text-decoration: none;
    font-size: 14px;
    padding: 7px 14px;
    border-radius: 8px;
    transition: color 0.2s, background 0.2s;
    font-family: var(--font-body);
  }
  .nav-link:hover { color: var(--text); background: rgba(255,255,255,0.05); }

  .btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 13px 28px;
    background: #ffffff;
    color: #000000;
    border: none;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 700;
    font-family: var(--font-body);
    cursor: pointer;
    letter-spacing: -0.2px;
    transition: transform 0.15s, box-shadow 0.15s, background 0.2s;
    position: relative;
    overflow: hidden;
  }
  .btn-primary::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%);
    opacity: 0;
    transition: opacity 0.2s;
  }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 32px rgba(255,255,255,0.15); }
  .btn-primary:hover::after { opacity: 1; }
  .btn-primary:active { transform: translateY(0); }

  .btn-ghost {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 12px 26px;
    background: transparent;
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 10px;
    font-size: 14px;
    font-family: var(--font-body);
    cursor: pointer;
    letter-spacing: -0.2px;
    transition: border-color 0.2s, background 0.2s;
  }
  .btn-ghost:hover { border-color: var(--border-hover); background: rgba(255,255,255,0.03); }

  .feature-card {
    padding: 28px;
    border: 1px solid var(--border);
    border-radius: 16px;
    background: var(--surface);
    transition: border-color 0.25s, transform 0.25s, background 0.25s;
    position: relative;
    overflow: hidden;
  }
  .feature-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
    opacity: 0;
    transition: opacity 0.3s;
  }
  .feature-card:hover { border-color: var(--border-hover); transform: translateY(-3px); background: var(--surface2); }
  .feature-card:hover::before { opacity: 1; }

  .stat-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border: 1px solid var(--border);
    border-radius: 100px;
    font-size: 13px;
    color: var(--muted);
    background: var(--surface);
    font-family: var(--font-body);
  }

  .code-window {
    background: #0a0a0c;
    border: 1px solid var(--border);
    border-radius: 16px;
    overflow: hidden;
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    font-size: 13px;
    line-height: 1.7;
  }
  .code-titlebar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--border);
    background: var(--surface);
  }
  .code-dot { width: 10px; height: 10px; border-radius: 50%; }

  .gradient-text {
    background: linear-gradient(135deg, #ffffff 0%, #888 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .section-label {
    display: inline-block;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--muted);
    font-family: var(--font-body);
    margin-bottom: 16px;
  }

  .divider { width: 1px; height: 16px; background: var(--border); display: inline-block; }

  .logo-text {
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 21px;
    color: #ffffff;
    letter-spacing: -0.5px;
  }

  .metric-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 0;
    border-bottom: 1px solid var(--border);
  }
  .metric-row:last-child { border-bottom: none; }

  .badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 100px;
    font-size: 11px;
    font-weight: 500;
    font-family: var(--font-body);
  }

  .scroll-fade-in {
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.7s ease, transform 0.7s ease;
  }
  .scroll-fade-in.visible {
    opacity: 1;
    transform: translateY(0);
  }
`;

const CODE_LINES = [
  { indent: 0, tokens: [{ t: 'from', c: '#7c7c8a' }, { t: ' sklearn.svm ', c: '#b0b0c0' }, { t: 'import', c: '#7c7c8a' }, { t: ' SVC', c: '#e2e2f0' }] },
  { indent: 0, tokens: [{ t: 'from', c: '#7c7c8a' }, { t: ' sklearn.metrics ', c: '#b0b0c0' }, { t: 'import', c: '#7c7c8a' }, { t: ' classification_report', c: '#e2e2f0' }] },
  { indent: 0, tokens: [] },
  { indent: 0, tokens: [{ t: '# Load preprocessed data', c: '#4a4a5a' }] },
  { indent: 0, tokens: [{ t: 'X_train, X_test, y_train, y_test', c: '#e2e2f0' }, { t: ' = ', c: '#7c7c8a' }, { t: 'split(', c: '#b0b0c0' }, { t: 'data', c: '#e2e2f0' }, { t: ')', c: '#b0b0c0' }] },
  { indent: 0, tokens: [] },
  { indent: 0, tokens: [{ t: 'model', c: '#e2e2f0' }, { t: ' = ', c: '#7c7c8a' }, { t: 'SVC(', c: '#c8c8e0' }, { t: 'kernel', c: '#b8b0d0' }, { t: '=', c: '#7c7c8a' }, { t: "'rbf'", c: '#8fd4a0' }, { t: ', ', c: '#7c7c8a' }, { t: 'C', c: '#b8b0d0' }, { t: '=', c: '#7c7c8a' }, { t: '1.0', c: '#f0c060' }, { t: ')', c: '#c8c8e0' }] },
  { indent: 0, tokens: [{ t: 'model', c: '#e2e2f0' }, { t: '.fit(', c: '#c8c8e0' }, { t: 'X_train, y_train', c: '#e2e2f0' }, { t: ')', c: '#c8c8e0' }] },
  { indent: 0, tokens: [] },
  { indent: 0, tokens: [{ t: '# [METRIC] accuracy=', c: '#4a4a5a' }, { t: '0.9423', c: '#8fd4a0' }] },
  { indent: 0, tokens: [{ t: '# [METRIC] f1=', c: '#4a4a5a' }, { t: '0.9381', c: '#8fd4a0' }] },
];

const FEATURES = [
  { icon: <Code2 size={18} />, title: 'Live Code Execution', desc: 'Run Python inline and stream output, metrics, and plots in real time via Judge0.' },
  { icon: <FlaskConical size={18} />, title: 'Experiment Tracking', desc: 'Log hyperparameters, compare runs side by side, auto-generate charts from metrics.' },
  { icon: <Users size={18} />, title: 'Real-time Collaboration', desc: 'Yjs-powered live cursors and instant sync across Theory, Formula, Code, and Notes.' },
  { icon: <GitFork size={18} />, title: 'Fork & Build', desc: 'Fork any public algorithm project and build your own implementation on top.' },
  { icon: <BookOpen size={18} />, title: 'Structured Workspaces', desc: 'Every project has locked sections: Theory, Formula, Code, Experiments, Visualizations.' },
  { icon: <Shield size={18} />, title: 'Version History', desc: 'Every change is snapshotted. Commit, diff, and revert any section at any time.' },
  { icon: <BarChart3 size={18} />, title: 'Auto-Visualizations', desc: 'Matplotlib output is intercepted and rendered as interactive Recharts automatically.' },
  { icon: <Zap size={18} />, title: 'Colab Integration', desc: 'Export any project as .ipynb and open directly in Google Colab in one click.' },
];

const METRICS = [
  { label: 'Accuracy', value: '94.2%', delta: '+2.1%', pos: true },
  { label: 'F1 Score', value: '0.938', delta: '+0.04', pos: true },
  { label: 'Train Time', value: '1.2s', delta: '-0.3s', pos: true },
  { label: 'Memory', value: '128 MB', delta: '—', pos: null },
];

const PATHS = [
  { label: 'Classic ML', steps: ['Linear Reg', 'Logistic Reg', 'SVM', 'Random Forest', 'XGBoost'] },
  { label: 'Deep Learning', steps: ['Perceptron', 'MLP', 'CNN', 'RNN/LSTM', 'Transformer'] },
];

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.scroll-fade-in');
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && e.target.classList.add('visible')),
      { threshold: 0.12 }
    );
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

export function LandingPage() {
  const navigate = useNavigate();
  const [activePath, setActivePath] = useState(0);
  useScrollReveal();

  return (
    <>
      <style>{css}</style>

      <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-body)', overflowX: 'hidden' }}>

        {/* ── BACKGROUND GRID ─────────────────────────── */}
        <div style={{
          position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%)',
        }} />

        {/* ── RADIAL GLOW ─────────────────────────────── */}
        <div style={{
          position: 'fixed', top: '-20%', left: '50%', transform: 'translateX(-50%)',
          width: 900, height: 600,
          background: 'radial-gradient(ellipse, rgba(255,255,255,0.04) 0%, transparent 70%)',
          pointerEvents: 'none', zIndex: 0,
          animation: 'pulse 8s ease-in-out infinite',
        }} />

        {/* ── NAVBAR ──────────────────────────────────── */}
        <nav style={{
          position: 'sticky', top: 0, zIndex: 100,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 48px', height: 60,
          borderBottom: '1px solid var(--border)',
          background: 'rgba(6,6,8,0.7)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}>
          <span className="logo-text">AlgoForge</span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Link to="/explore" className="nav-link">Explore</Link>
            <div className="divider" style={{ margin: '0 4px' }} />
            <Link to="/login" className="nav-link">Sign in</Link>
            <button
              className="btn-primary"
              onClick={() => navigate('/register')}
              style={{ padding: '8px 20px', fontSize: 13, marginLeft: 4 }}
            >
              Get started <ArrowRight size={13} />
            </button>
          </div>
        </nav>

        {/* ── HERO ────────────────────────────────────── */}
        <section style={{ position: 'relative', zIndex: 1, padding: '100px 48px 80px', maxWidth: 1100, margin: '0 auto' }}>

          {/* badge */}
          <div className="hero-animate-1" style={{ marginBottom: 36, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="stat-chip">
              <Star size={11} style={{ color: '#ffffff' }} />
              Open to all engineers
            </span>
            <span className="stat-chip">
              <Terminal size={11} />
              Python · Jupyter · Colab
            </span>
          </div>

          {/* headline */}
          <h1 className="hero-animate-2" style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(44px, 6.5vw, 84px)',
            fontWeight: 800,
            lineHeight: 1.03,
            letterSpacing: '-3px',
            color: '#ffffff',
            maxWidth: 780,
            marginBottom: 28,
          }}>
            Where ML engineers
            <br />
            <span className="gradient-text">think in code.</span>
          </h1>

          {/* sub */}
          <p className="hero-animate-3" style={{
            fontSize: 17, color: 'var(--muted)', maxWidth: 520,
            lineHeight: 1.8, marginBottom: 44, fontWeight: 300,
          }}>
            AlgoForge is a structured workspace for documenting, experimenting, and collaborating on machine learning algorithms — from raw theory to running code.
          </p>

          {/* CTAs */}
          <div className="hero-animate-4" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <button className="btn-primary" onClick={() => navigate('/register')} style={{ padding: '14px 32px', fontSize: 15 }}>
              Start building free <ArrowRight size={15} />
            </button>
            <button className="btn-ghost" onClick={() => navigate('/explore')} style={{ padding: '13px 28px', fontSize: 15 }}>
              Browse algorithms
            </button>
          </div>

          <p className="hero-animate-4" style={{ color: 'var(--subtle)', fontSize: 12, marginTop: 20, letterSpacing: '0.02em' }}>
            No credit card · Free forever · Open to all
          </p>

          {/* ── HERO PREVIEW WINDOW ───── */}
          <div className="hero-animate-4" style={{ marginTop: 72, display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16, alignItems: 'start' }}>

            {/* Code window */}
            <div className="code-window">
              <div className="code-titlebar">
                <div className="code-dot" style={{ background: '#ff5f57' }} />
                <div className="code-dot" style={{ background: '#febc2e' }} />
                <div className="code-dot" style={{ background: '#28c840' }} />
                <span style={{ marginLeft: 10, color: 'var(--muted)', fontSize: 12 }}>model.py</span>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                  <span style={{ color: 'var(--muted)', fontSize: 11, padding: '2px 8px', border: '1px solid var(--border)', borderRadius: 4 }}>▶ Run</span>
                </div>
              </div>
              <div style={{ padding: '16px 20px' }}>
                {CODE_LINES.map((line, i) => (
                  <div key={i} style={{ display: 'flex', minHeight: 22 }}>
                    <span style={{ color: '#2a2a3a', fontSize: 11, width: 28, userSelect: 'none', flexShrink: 0, paddingTop: 1 }}>{i + 1}</span>
                    <span>
                      {line.tokens.map((tok, j) => (
                        <span key={j} style={{ color: tok.c }}>{tok.t}</span>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
              {/* output strip */}
              <div style={{ borderTop: '1px solid var(--border)', padding: '10px 20px', background: 'rgba(0,0,0,0.3)' }}>
                <span style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.08em' }}>OUTPUT</span>
                <div style={{ marginTop: 6, fontFamily: 'monospace', fontSize: 12 }}>
                  <div style={{ color: '#8fd4a0' }}>✓ Training complete — 1.2s</div>
                  <div style={{ color: 'var(--muted)', marginTop: 2 }}>Accuracy: <span style={{ color: '#e2e2f0' }}>94.23%</span> &nbsp;·&nbsp; F1: <span style={{ color: '#e2e2f0' }}>0.9381</span></div>
                </div>
              </div>
            </div>

            {/* Metrics panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

              {/* experiment card */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <span style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Run #4 · rbf kernel</span>
                  <span className="badge" style={{ background: 'rgba(143,212,160,0.1)', color: '#8fd4a0', border: '1px solid rgba(143,212,160,0.2)' }}>Completed</span>
                </div>
                {METRICS.map(m => (
                  <div key={m.label} className="metric-row">
                    <span style={{ fontSize: 13, color: 'var(--muted)', flex: 1 }}>{m.label}</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', fontFamily: 'monospace' }}>{m.value}</span>
                    {m.pos !== null && (
                      <span style={{ fontSize: 11, color: m.pos ? '#8fd4a0' : '#e07070', fontFamily: 'monospace', marginLeft: 8 }}>
                        {m.delta}
                      </span>
                    )}
                    {m.pos === null && <span style={{ fontSize: 11, color: 'var(--subtle)', marginLeft: 8 }}>—</span>}
                  </div>
                ))}
              </div>

              {/* collab avatars */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ display: 'flex' }}>
                  {['#5b5bd6', '#e07070', '#8fd4a0'].map((c, i) => (
                    <div key={i} style={{
                      width: 28, height: 28, borderRadius: '50%', background: c,
                      border: '2px solid var(--surface)', marginLeft: i === 0 ? 0 : -8,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700, color: '#fff',
                    }}>
                      {['A', 'J', 'M'][i]}
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>3 collaborators active</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 1 }}>Editing Theory section</div>
                </div>
                <div style={{ marginLeft: 'auto', width: 8, height: 8, borderRadius: '50%', background: '#8fd4a0', animation: 'pulse 2s infinite' }} />
              </div>

              {/* version */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 16 }}>
                <div style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Version history</div>
                {[
                  { msg: 'Tune kernel to RBF', time: '2m ago', you: true },
                  { msg: 'Add SMOTE preprocessing', time: '1h ago', you: false },
                  { msg: 'Initial SVM implementation', time: '3h ago', you: false },
                ].map((v, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: v.you ? '#ffffff' : 'var(--subtle)', flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: v.you ? 'var(--text)' : 'var(--muted)', flex: 1 }}>{v.msg}</span>
                    <span style={{ fontSize: 11, color: 'var(--subtle)' }}>{v.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── SOCIAL PROOF STRIP ──────────────────────── */}
        <div style={{ position: 'relative', zIndex: 1, borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '16px 48px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: 'var(--subtle)', textTransform: 'uppercase', letterSpacing: '0.1em', flexShrink: 0 }}>Built for</span>
            {['ML Engineers', 'Researchers', 'Students', 'Data Scientists', 'AI Teams'].map(label => (
              <span key={label} style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 300 }}>{label}</span>
            ))}
          </div>
        </div>

        {/* ── FEATURES GRID ───────────────────────────── */}
        <section className="scroll-fade-in" style={{ position: 'relative', zIndex: 1, padding: '100px 48px', maxWidth: 1100, margin: '0 auto' }}>
          <span className="section-label">Capabilities</span>
          <h2 style={{
            fontFamily: 'var(--font-display)', fontWeight: 700,
            fontSize: 'clamp(28px, 3.5vw, 48px)', letterSpacing: '-1.5px',
            color: '#ffffff', marginBottom: 12, maxWidth: 560,
          }}>
            Every layer of ML work, unified.
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 15, maxWidth: 460, marginBottom: 56, lineHeight: 1.75 }}>
            From scribbling out a formula to comparing 20 experiment runs — all in one structured project.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
            {FEATURES.map((f, i) => (
              <div key={f.title} className="feature-card scroll-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 16, color: 'rgba(255,255,255,0.7)',
                }}>
                  {f.icon}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, color: '#ffffff', marginBottom: 8, letterSpacing: '-0.3px' }}>{f.title}</h3>
                <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── LEARNING PATHS ──────────────────────────── */}
        <section className="scroll-fade-in" style={{ position: 'relative', zIndex: 1, padding: '80px 48px', borderTop: '1px solid var(--border)' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <span className="section-label">Learning Paths</span>
            <h2 style={{
              fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 3vw, 40px)',
              fontWeight: 700, letterSpacing: '-1px', color: '#ffffff', marginBottom: 40,
            }}>
              Follow a structured roadmap.
            </h2>

            {/* path selector */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 32 }}>
              {PATHS.map((p, i) => (
                <button
                  key={p.label}
                  onClick={() => setActivePath(i)}
                  style={{
                    padding: '8px 18px', borderRadius: 8, border: '1px solid',
                    borderColor: activePath === i ? 'rgba(255,255,255,0.3)' : 'var(--border)',
                    background: activePath === i ? 'rgba(255,255,255,0.06)' : 'transparent',
                    color: activePath === i ? '#ffffff' : 'var(--muted)',
                    fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-body)',
                    transition: 'all 0.2s',
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* steps */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 0, flexWrap: 'wrap' }}>
              {PATHS[activePath].steps.map((step, i) => (
                <div key={step} style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{
                    padding: '10px 20px', borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: i === 0 ? 'rgba(255,255,255,0.07)' : 'var(--surface)',
                    color: i === 0 ? '#ffffff' : 'var(--muted)',
                    fontSize: 13, fontWeight: i === 0 ? 600 : 400,
                    transition: 'all 0.2s',
                    cursor: 'default',
                  }}>
                    {step}
                  </div>
                  {i < PATHS[activePath].steps.length - 1 && (
                    <ChevronRight size={14} style={{ color: 'var(--subtle)', margin: '0 4px', flexShrink: 0 }} />
                  )}
                </div>
              ))}
            </div>

            <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 20 }}>
              Each step links to a full project workspace with theory, code, and experiments already structured.
            </p>
          </div>
        </section>

        {/* ── BOTTOM CTA ──────────────────────────────── */}
        <section className="scroll-fade-in" style={{
          position: 'relative', zIndex: 1,
          margin: '0 48px 80px', borderRadius: 24,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          padding: '80px 60px',
          textAlign: 'center',
          overflow: 'hidden',
        }}>
          {/* inner glow */}
          <div style={{
            position: 'absolute', top: '-60px', left: '50%', transform: 'translateX(-50%)',
            width: 600, height: 300,
            background: 'radial-gradient(ellipse, rgba(255,255,255,0.04) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)' }} />

          <span className="section-label">Get started</span>
          <h2 style={{
            fontFamily: 'var(--font-display)', fontWeight: 800,
            fontSize: 'clamp(30px, 4vw, 52px)', letterSpacing: '-1.5px',
            color: '#ffffff', marginBottom: 16, lineHeight: 1.1,
          }}>
            Ship better ML, together.
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 16, marginBottom: 40, maxWidth: 440, margin: '0 auto 40px', lineHeight: 1.75 }}>
            Join engineers who document their algorithms, run experiments, and collaborate in real time.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={() => navigate('/register')} style={{ padding: '15px 40px', fontSize: 15 }}>
              Create free account <ArrowRight size={15} />
            </button>
            <button className="btn-ghost" onClick={() => navigate('/explore')} style={{ padding: '14px 32px', fontSize: 15 }}>
              Explore first
            </button>
          </div>
        </section>

        {/* ── FOOTER ──────────────────────────────────── */}
        <footer style={{
          position: 'relative', zIndex: 1,
          padding: '28px 48px',
          borderTop: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: 16,
        }}>
          <span className="logo-text" style={{ fontSize: 16 }}>AlgoForge</span>
          <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
            {[['Explore', '/explore'], ['Sign in', '/login'], ['Register', '/register']].map(([label, path]) => (
              <Link
                key={label} to={path}
                style={{ color: 'var(--muted)', textDecoration: 'none', fontSize: 13, transition: 'color 0.2s' }}
                onMouseOver={e => (e.currentTarget.style.color = '#ffffff')}
                onMouseOut={e => (e.currentTarget.style.color = 'var(--muted)')}
              >
                {label}
              </Link>
            ))}
          </div>
          <span style={{ color: '#d1c6c6ff', fontSize: 12 }}>Jitendra Chaudhary © 2026 AlgoForge</span>
        </footer>

      </div>
    </>
  );
}