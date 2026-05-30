import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Plus, Trash2, X, Loader2, AlertCircle } from 'lucide-react';
import { projectsApi } from '../../api/projects.api';
import { experimentsApi } from '../../api/experiments.api';
import { useExperiments } from '../../socket/useExperiments';
import { EmptyState } from './shared/EmptyState';
import toast from 'react-hot-toast';

export function Experiments() {
  const qc = useQueryClient();
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', params: [{ key: '', value: '' }] });

  const { data: projectsRes } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.getProjects(),
  });

  const projects: Array<{ id: string; slug: string; title: string }> =
    projectsRes?.data?.data ?? projectsRes?.data?.projects ?? [];

  const pid = selectedProject ?? projects[0]?.id;

  const { data: expsRes, isLoading } = useQuery({
    queryKey: ['experiments', pid],
    queryFn: () => experimentsApi.getExperiments(pid!),
    enabled: !!pid,
  });

  const { experiments: liveStatus } = useExperiments(pid);

  const rawExps: Array<{
    id: string; name: string; status: string; metrics?: Record<string, number>;
    hyperparams?: Record<string, unknown>; createdAt: string;
  }> = expsRes?.data?.data ?? expsRes?.data?.experiments ?? [];

  // Merge live socket status with API data
  const experiments = rawExps.map(e => ({
    ...e,
    ...(liveStatus[e.id] ?? {}),
  }));

  const deleteMutation = useMutation({
    mutationFn: (expId: string) => experimentsApi.deleteExperiment(pid!, expId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['experiments', pid] }); toast.success('Experiment deleted'); },
  });

  const createMutation = useMutation({
    mutationFn: () => {
      const hyperparams = Object.fromEntries(form.params.filter(p => p.key).map(p => [p.key, p.value]));
      return experimentsApi.createExperiment(pid!, { name: form.name, description: form.description, hyperparams });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['experiments', pid] });
      setShowModal(false);
      setForm({ name: '', description: '', params: [{ key: '', value: '' }] });
      toast.success('Experiment queued!');
    },
    onError: (err: unknown) => toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed'),
  });

  const bestExp = experiments.length > 0 ? experiments.reduce((best, e) => {
    const eAcc = e.metrics?.accuracy ?? 0;
    const bAcc = best?.metrics?.accuracy ?? 0;
    return eAcc > bAcc ? e : best;
  }, experiments[0]) : null;

  const chartData = experiments.slice(-10).map(e => ({
    name: e.name.split(' ')[0],
    accuracy: ((e.metrics?.accuracy ?? 0) * 100).toFixed(1),
    f1: ((e.metrics?.f1 ?? 0) * 100).toFixed(1),
  }));

  return (
    <div style={{ padding: 24, fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 700 }}>Experiments</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {projects.length > 0 && (
            <select value={pid ?? ''} onChange={e => setSelectedProject(e.target.value)}
              style={{ padding: '6px 12px', background: '#111111', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 13, outline: 'none' }}>
              {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          )}
          <button onClick={() => { if (!pid) { toast.error('Select a project first'); return; } setShowModal(true); }}
            style={{ padding: '8px 20px', background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Plus size={15} /> New Run
          </button>
        </div>
      </div>

      {!pid && (
        <EmptyState title="No projects" description="Create a project first to run experiments." />
      )}

      {pid && isLoading && (
        <div style={{ height: 200, background: '#111111', borderRadius: 12, border: '1px solid #1E1E1E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Loader2 size={24} style={{ color: '#606060', animation: 'spin 0.8s linear infinite' }} />
        </div>
      )}

      {pid && !isLoading && experiments.length === 0 && (
        <EmptyState title="No experiments yet" description="Click '+ New Run' to start your first experiment." icon={<AlertCircle size={40} />} action={{ label: '+ New Run', onClick: () => setShowModal(true) }} />
      )}

      {pid && !isLoading && experiments.length > 0 && (
        <>
          {/* Table */}
          <div style={{ borderRadius: 12, overflow: 'hidden', background: '#111111', border: '1px solid #1E1E1E', marginBottom: 24 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#0D0D0D' }}>
                  {['RUN NAME', 'STATUS', 'ACCURACY', 'F1', 'LOSS', 'TRAIN TIME', ''].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {experiments.map(exp => {
                  const isBest = bestExp?.id === exp.id;
                  return (
                    <tr key={exp.id} style={{ borderTop: '1px solid #1A1A1A' }}>
                      <td style={{ padding: '12px 16px', color: '#FFFFFF', fontSize: 14, fontWeight: isBest ? 600 : 400 }}>{exp.name}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600, background: exp.status === 'completed' ? '#0A2A0A' : exp.status === 'running' ? '#1A1A0A' : exp.status === 'failed' ? '#2A0A0A' : '#1A1A1A', color: exp.status === 'completed' ? '#4CAF50' : exp.status === 'running' ? '#FFC107' : exp.status === 'failed' ? '#FF4545' : '#A0A0A0' }}>
                          {exp.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', color: isBest ? '#FFFFFF' : '#A0A0A0', fontSize: 14, fontWeight: isBest ? 600 : 400 }}>{exp.metrics?.accuracy ? (exp.metrics.accuracy * 100).toFixed(1) + '%' : '—'}</td>
                      <td style={{ padding: '12px 16px', color: '#A0A0A0', fontSize: 14 }}>{exp.metrics?.f1 ? (exp.metrics.f1 * 100).toFixed(1) + '%' : '—'}</td>
                      <td style={{ padding: '12px 16px', color: '#A0A0A0', fontSize: 14 }}>{exp.metrics?.loss?.toFixed(4) ?? '—'}</td>
                      <td style={{ padding: '12px 16px', color: '#A0A0A0', fontSize: 14 }}>{exp.metrics?.trainTime ? `${exp.metrics.trainTime.toFixed(2)}s` : '—'}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <button onClick={() => deleteMutation.mutate(exp.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#505050', display: 'flex' }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Charts */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[['Accuracy by Run', 'accuracy'], ['F1 Score by Run', 'f1']].map(([title, key]) => (
              <div key={title} style={{ borderRadius: 12, padding: 20, background: '#111111', border: '1px solid #1E1E1E' }}>
                <div style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 600, marginBottom: 16 }}>{title}</div>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" stroke="#505050" tick={{ fill: '#A0A0A0', fontSize: 11 }} />
                    <YAxis stroke="#505050" tick={{ fill: '#A0A0A0', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: '#1A1A1A', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 12 }} />
                    <Bar dataKey={key} fill="#FFFFFF" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ))}
          </div>
        </>
      )}

      {/* New Experiment Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div style={{ width: 460, background: '#111111', border: '1px solid #262626', borderRadius: 16, padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ color: '#FFFFFF', fontSize: 17, fontWeight: 700 }}>New Experiment Run</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#606060' }}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>Run name</label>
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. RBF Tuned v2"
                  style={{ width: '100%', height: 40, padding: '0 12px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label style={{ fontSize: 13, color: '#A0A0A0' }}>Hyperparameters</label>
                  <button onClick={() => setForm(p => ({ ...p, params: [...p.params, { key: '', value: '' }] }))}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#606060', fontSize: 12 }}>+ Add</button>
                </div>
                {form.params.map((param, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input value={param.key} onChange={e => setForm(p => { const params = [...p.params]; params[i] = { ...params[i], key: e.target.value }; return { ...p, params }; })} placeholder="key"
                      style={{ flex: 1, height: 36, padding: '0 10px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 6, color: '#FFFFFF', fontSize: 13, outline: 'none' }} />
                    <input value={param.value} onChange={e => setForm(p => { const params = [...p.params]; params[i] = { ...params[i], value: e.target.value }; return { ...p, params }; })} placeholder="value"
                      style={{ flex: 1, height: 36, padding: '0 10px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 6, color: '#FFFFFF', fontSize: 13, outline: 'none' }} />
                    {form.params.length > 1 && (
                      <button onClick={() => setForm(p => ({ ...p, params: p.params.filter((_, j) => j !== i) }))}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#505050' }}><X size={14} /></button>
                    )}
                  </div>
                ))}
              </div>
              <button onClick={() => createMutation.mutate()} disabled={createMutation.isPending || !form.name}
                style={{ height: 42, background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                {createMutation.isPending && <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} />}
                Start experiment
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
