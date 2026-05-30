import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { GitFork, ArrowUp, MessageSquare, Search, ShieldAlert } from 'lucide-react';
import { exploreApi } from '../../api/explore.api';
import { projectsApi } from '../../api/projects.api';
import { adminApi } from '../../api/admin.api';
import { useAuthStore } from '../../store/authStore';
import { ProjectCardSkeleton } from './shared/LoadingSkeleton';
import { EmptyState } from './shared/EmptyState';
import toast from 'react-hot-toast';

const FILTERS = ['All', 'Supervised', 'Unsupervised', 'Deep Learning', 'NLP', 'RL'];

function ProjectCard({ project, onFork, onUpvote, onModerate, canModerate }: {
  project: { id: string; slug: string; title: string; category: string; difficulty: string; description: string; tags: string[]; author?: { name: string }; forkCount: number; commentCount: number; upvoteCount: number; isUpvoted: boolean };
  onFork: (id: string) => void;
  onUpvote: (id: string) => void;
  onModerate?: (id: string) => void;
  canModerate?: boolean;
}) {
  const navigate = useNavigate();
  return (
    <div style={{ borderRadius: 12, padding: 20, background: '#111111', border: '1px solid #1E1E1E', display: 'flex', flexDirection: 'column', cursor: 'pointer' }}
      onClick={() => navigate(`/explore/${project.slug}`)}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 11, color: '#505050', fontWeight: 600, letterSpacing: '0.06em' }}>{project.category?.toUpperCase()}</span>
        <span style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#808080', fontSize: 11 }}>{project.difficulty}</span>
      </div>
      <h3 style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 600, marginBottom: 8, lineHeight: 1.3 }}>{project.title}</h3>
      <p style={{ color: '#808080', fontSize: 13, lineHeight: 1.5, marginBottom: 12, flex: 1 }}>{project.description}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
        {(project.tags || []).slice(0, 3).map(t => (
          <span key={t} style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 4, color: '#808080', fontSize: 11 }}>{t}</span>
        ))}
      </div>
      {project.author && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#262626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#A0A0A0', fontWeight: 600 }}>
            {project.author.name?.[0]?.toUpperCase()}
          </div>
          <span style={{ color: '#606060', fontSize: 12 }}>by {project.author.name}</span>
        </div>
      )}
      <div style={{ height: 1, background: '#1A1A1A', marginBottom: 12 }} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 14 }}>
        {canModerate && onModerate && (
          <button onClick={e => { e.stopPropagation(); onModerate(project.id); }} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', fontSize: 12, marginRight: 'auto' }} title="Hide from Explore">
            <ShieldAlert size={14} /> Hide
          </button>
        )}
        <button onClick={e => { e.stopPropagation(); onFork(project.id); }} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', color: '#505050', fontSize: 12 }}>
          <GitFork size={14} />{project.forkCount ?? 0}
        </button>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#505050', fontSize: 12 }}>
          <MessageSquare size={14} />{project.commentCount ?? 0}
        </span>
        <button onClick={e => { e.stopPropagation(); onUpvote(project.id); }} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', color: project.isUpvoted ? '#FFFFFF' : '#505050', fontSize: 12 }}>
          <ArrowUp size={14} />{project.upvoteCount ?? 0}
        </button>
      </div>
    </div>
  );
}

export function Explore() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [searchQ, setSearchQ] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('popular');
  const [difficulty, setDifficulty] = useState('All');

  const user = useAuthStore(state => state.user);
  const permissions = useAuthStore(state => state.permissions);
  const canModerate = user?.role === 'admin' || permissions.includes('explore_moderate');

  const params = {
    q: searchQ || undefined,
    category: category !== 'All' ? category : undefined,
    sort,
    difficulty: difficulty !== 'All' ? difficulty : undefined,
  };

  const { data, isLoading } = useQuery({
    queryKey: ['explore', params],
    queryFn: () => exploreApi.getExplore(params),
    staleTime: 20_000,
  });

  const { data: trendingData, isLoading: trendingLoading } = useQuery({
    queryKey: ['explore', 'trending'],
    queryFn: () => exploreApi.getTrending(),
    staleTime: 60_000,
  });

  const forkMutation = useMutation({
    mutationFn: (id: string) => projectsApi.forkProject(id),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      const slug = res.data.data?.slug;
      toast.success('Forked!');
      if (slug) navigate(`/projects/${slug}`);
    },
  });

  const upvoteMutation = useMutation({
    mutationFn: (id: string) => projectsApi.upvoteProject(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['explore'] }),
  });

  const moderateMutation = useMutation({
    mutationFn: (id: string) => adminApi.moderateProject(id, { action: 'hide', reason: 'Community guidelines violation' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['explore'] });
      toast.success('Project hidden from Explore');
    }
  });

  const projects = data?.data?.data ?? data?.data?.projects ?? [];
  const trending = trendingData?.data?.data ?? trendingData?.data?.projects ?? [];

  return (
    <div style={{ padding: 24, fontFamily: 'DM Sans, sans-serif' }}>
      <h1 style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 700, marginBottom: 20 }}>Explore</h1>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 20 }}>
        <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#606060' }} />
        <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search algorithms, techniques, or topics..."
          style={{ width: '100%', height: 44, padding: '0 16px 0 42px', background: '#111111', border: '1px solid #1E1E1E', borderRadius: 10, color: '#FFFFFF', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
        />
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {FILTERS.map(f => (
            <button key={f} onClick={() => setCategory(f)}
              style={{ padding: '6px 14px', borderRadius: 20, fontSize: 13, cursor: 'pointer', border: 'none', fontWeight: 500, background: category === f ? '#FFFFFF' : 'transparent', color: category === f ? '#000' : '#A0A0A0', outline: category === f ? 'none' : '1px solid #262626' }}>
              {f}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {[['sort', sort, [['popular', 'Sort by Popular'], ['recent', 'Sort by Recent'], ['name', 'Sort by Name']]] as [string, string, [string, string][]], ['difficulty', difficulty, [['All', 'All Difficulties'], ['Beginner', 'Beginner'], ['Intermediate', 'Intermediate'], ['Advanced', 'Advanced']]] as [string, string, [string, string][]]].map(([k, val, opts]) => (
            <select key={k} value={val} onChange={e => k === 'sort' ? setSort(e.target.value) : setDifficulty(e.target.value)}
              style={{ padding: '6px 12px', background: '#111111', border: '1px solid #262626', borderRadius: 8, color: '#A0A0A0', fontSize: 13, outline: 'none' }}>
              {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          ))}
        </div>
      </div>

      {/* Trending */}
      {!searchQ && trending.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 16 }}>TRENDING THIS WEEK</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {trendingLoading ? [1, 2, 3].map(i => <ProjectCardSkeleton key={i} />) :
              trending.slice(0, 3).map((p: typeof projects[0]) => (
                <ProjectCard key={p.id} project={p} onFork={id => forkMutation.mutate(id)} onUpvote={id => upvoteMutation.mutate(id)} onModerate={id => moderateMutation.mutate(id)} canModerate={canModerate} />
              ))
            }
          </div>
        </div>
      )}

      {/* All Projects */}
      <div>
        {!searchQ && <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 16 }}>ALL PROJECTS</div>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {isLoading && [1, 2, 3, 4, 5, 6].map(i => <ProjectCardSkeleton key={i} />)}
          {!isLoading && projects.length === 0 && (
            <div style={{ gridColumn: '1/-1' }}>
              <EmptyState title="No projects found" description="Try adjusting your search or filters." />
            </div>
          )}
          {!isLoading && projects.map((p: typeof projects[0]) => (
            <ProjectCard key={p.id} project={p} onFork={id => forkMutation.mutate(id)} onUpvote={id => upvoteMutation.mutate(id)} onModerate={id => moderateMutation.mutate(id)} canModerate={canModerate} />
          ))}
        </div>
      </div>
    </div>
  );
}
