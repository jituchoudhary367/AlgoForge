import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { GitFork, MessageSquare, ArrowUp, Bookmark, Plus, X, Loader2 } from 'lucide-react';
import { projectsApi } from '../../api/projects.api';
import { ProjectCardSkeleton } from './shared/LoadingSkeleton';
import { EmptyState } from './shared/EmptyState';
import toast from 'react-hot-toast';

const FILTERS = ['All', 'Supervised', 'Unsupervised', 'Deep Learning', 'NLP', 'RL', 'Computer Vision'];
const DIFFICULTIES = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const TEMPLATES = ['blank', 'classification', 'regression', 'clustering', 'nlp', 'cv'];

export function MyProjects() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('recent');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', category: '', difficulty: 'Beginner', visibility: 'private', template: 'blank', tags: '', description: '', theory: '', formula: '', code: '' });
  const [formError, setFormError] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['projects', category, sort],
    queryFn: () => projectsApi.getProjects({
      category: category !== 'All' ? category : undefined,
      sort,
    }),
  });

  const projects: Array<{
    id: string; slug: string; title: string; category: string; difficulty: string;
    description: string; tags: string[]; updatedAt: string;
    forkCount: number; commentCount: number; upvoteCount: number; isBookmarked: boolean; isUpvoted: boolean;
  }> = data?.data?.data ?? data?.data?.projects ?? [];

  const createMutation = useMutation({
    mutationFn: (d: typeof form) => projectsApi.createProject({ ...d, tags: d.tags.split(',').map(t => t.trim()).filter(Boolean) }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      const slug = res.data.data?.slug ?? res.data.slug;
      setShowModal(false);
      toast.success('Project created!');
      if (slug) navigate(`/projects/${slug}`);
    },
    onError: (err: unknown) => {
      setFormError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create project');
    },
  });

  const upvoteMutation = useMutation({
    mutationFn: (id: string) => projectsApi.upvoteProject(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });

  const bookmarkMutation = useMutation({
    mutationFn: (id: string) => projectsApi.bookmarkProject(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });

  const forkMutation = useMutation({
    mutationFn: (id: string) => projectsApi.forkProject(id),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      const slug = res.data.data?.slug;
      toast.success('Project forked!');
      if (slug) navigate(`/projects/${slug}`);
    },
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim()) { setFormError('Title is required'); return; }
    if (!form.category.trim()) { setFormError('Category is required'); return; }
    if (!form.theory.trim()) { setFormError('Theory is required'); return; }
    if (!form.formula.trim()) { setFormError('Formula is required'); return; }
    if (!form.code.trim()) { setFormError('Code is required'); return; }
    createMutation.mutate(form);
  };

  return (
    <div style={{ padding: 24, fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 700 }}>My Projects</h1>
        <button onClick={() => setShowModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 20px', background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
          <Plus size={16} /> New Project
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {FILTERS.map(f => (
            <button key={f} onClick={() => setCategory(f)}
              style={{ padding: '6px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer', border: 'none',
                background: category === f ? '#FFFFFF' : 'transparent',
                color: category === f ? '#000000' : '#A0A0A0',
                outline: category === f ? 'none' : '1px solid #262626',
              }}>
              {f}
            </button>
          ))}
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)}
          style={{ padding: '6px 12px', background: '#111111', border: '1px solid #262626', borderRadius: 8, color: '#A0A0A0', fontSize: 13, outline: 'none' }}>
          <option value="recent">Sort by Recent</option>
          <option value="name">Sort by Name</option>
          <option value="upvotes">Sort by Upvotes</option>
        </select>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {isLoading && [1, 2, 3, 4, 5, 6].map(i => <ProjectCardSkeleton key={i} />)}
        {!isLoading && projects.length === 0 && (
          <div style={{ gridColumn: '1/-1' }}>
            <EmptyState title="No projects yet" description="Create your first algorithm project to get started." action={{ label: '+ New Project', onClick: () => setShowModal(true) }} />
          </div>
        )}
        {!isLoading && projects.map(p => (
          <div key={p.id} style={{ borderRadius: 12, padding: 20, background: '#111111', border: '1px solid #1E1E1E', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: '#505050', fontWeight: 600, letterSpacing: '0.06em' }}>{p.category?.toUpperCase()}</span>
              <span style={{ padding: '3px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#808080', fontSize: 11 }}>{p.difficulty}</span>
            </div>
            <button onClick={() => navigate(`/projects/${p.slug}`)} style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', flex: 1 }}>
              <h3 style={{ color: '#FFFFFF', fontSize: 17, fontWeight: 600, marginBottom: 8, lineHeight: 1.3 }}>{p.title}</h3>
              <p style={{ color: '#808080', fontSize: 13, lineHeight: 1.5, marginBottom: 12 }}>{p.description}</p>
            </button>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {(p.tags || []).slice(0, 3).map(t => (
                <span key={t} style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 4, color: '#808080', fontSize: 11 }}>{t}</span>
              ))}
            </div>
            <div style={{ height: 1, background: '#1A1A1A', marginBottom: 12 }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ color: '#505050', fontSize: 12 }}>{new Date(p.updatedAt).toLocaleDateString()}</span>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <button onClick={() => forkMutation.mutate(p.id)} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', color: '#505050' }}>
                  <GitFork size={14} /><span style={{ fontSize: 12 }}>{p.forkCount ?? 0}</span>
                </button>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#505050', fontSize: 12 }}>
                  <MessageSquare size={14} />{p.commentCount ?? 0}
                </span>
                <button onClick={() => upvoteMutation.mutate(p.id)} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', color: p.isUpvoted ? '#FFFFFF' : '#505050' }}>
                  <ArrowUp size={14} /><span style={{ fontSize: 12 }}>{p.upvoteCount ?? 0}</span>
                </button>
                <button onClick={() => bookmarkMutation.mutate(p.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: p.isBookmarked ? '#FFFFFF' : '#505050' }}>
                  <Bookmark size={14} fill={p.isBookmarked ? '#FFFFFF' : 'none'} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div style={{ width: 480, background: '#111111', border: '1px solid #262626', borderRadius: 16, padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 700 }}>New Project</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#606060' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {formError && <div style={{ padding: '8px 12px', background: '#1A0A0A', border: '1px solid #5C1A1A', borderRadius: 8, color: '#FF6B6B', fontSize: 13 }}>{formError}</div>}
              {[['title', 'Title', 'text', 'e.g. Support Vector Machine'], ['category', 'Category', 'text', 'e.g. Supervised Learning']].map(([k, l, t, ph]) => (
                <div key={k}>
                  <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>{l}</label>
                  <input type={t} value={form[k as keyof typeof form]} placeholder={ph}
                    onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
                    style={{ width: '100%', height: 40, padding: '0 12px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              ))}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>Difficulty</label>
                  <select value={form.difficulty} onChange={e => setForm(p => ({ ...p, difficulty: e.target.value }))}
                    style={{ width: '100%', height: 40, padding: '0 12px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 14, outline: 'none' }}>
                    {DIFFICULTIES.filter(d => d !== 'All').map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>Visibility</label>
                  <select value={form.visibility} onChange={e => setForm(p => ({ ...p, visibility: e.target.value }))}
                    style={{ width: '100%', height: 40, padding: '0 12px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 14, outline: 'none' }}>
                    <option value="private">Private</option>
                    <option value="public">Public</option>
                    <option value="invite">Invite-only</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>Tags <span style={{ color: '#505050' }}>(comma separated)</span></label>
                <input value={form.tags} onChange={e => setForm(p => ({ ...p, tags: e.target.value }))} placeholder="Classification, Optimization"
                  style={{ width: '100%', height: 40, padding: '0 12px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>Description</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2} placeholder="Brief description..."
                  style={{ width: '100%', padding: '8px 12px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>Theory (Required)</label>
                <textarea value={form.theory} onChange={e => setForm(p => ({ ...p, theory: e.target.value }))} rows={2} placeholder="Main concepts..."
                  style={{ width: '100%', padding: '8px 12px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>Formula (Required)</label>
                  <textarea value={form.formula} onChange={e => setForm(p => ({ ...p, formula: e.target.value }))} rows={2} placeholder="Formulas..."
                    style={{ width: '100%', padding: '8px 12px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, color: '#A0A0A0', marginBottom: 6 }}>Code (Required)</label>
                  <textarea value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value }))} rows={2} placeholder="Initial code..."
                    style={{ width: '100%', padding: '8px 12px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 14, outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'monospace' }}
                  />
                </div>
              </div>
              <button type="submit" disabled={createMutation.isPending}
                style={{ height: 42, background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                {createMutation.isPending && <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} />}
                {createMutation.isPending ? 'Creating...' : 'Create project'}
              </button>
            </form>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
