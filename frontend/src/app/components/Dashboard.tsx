import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { projectsApi } from '../../api/projects.api';
import { useAuthStore } from '../../store/authStore';
import { ProjectCardSkeleton } from './shared/LoadingSkeleton';
import { EmptyState } from './shared/EmptyState';

export function Dashboard() {
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);

  const { data: projectsRes, isLoading: projectsLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.getProjects(),
  });

  const projects: Array<{ id: string; title: string; category: string; difficulty: string; updatedAt: string; slug: string }> =
    projectsRes?.data?.data ?? projectsRes?.data?.projects ?? [];

  const stats = [
    { label: 'Projects', value: projects.length },
    { label: 'Active Experiments', value: '—' },
    { label: 'Collaborators', value: '—' },
  ];

  const recent = projects.slice(0, 5);
  const pinned = projects.filter((p: { isBookmarked?: boolean }) => p.isBookmarked).slice(0, 4);

  return (
    <div style={{ padding: 24 }}>
      {/* Welcome */}
      {user && (
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 700, fontFamily: 'DM Sans, sans-serif', marginBottom: 4 }}>
            Welcome back, {user.name.split(' ')[0]} 👋
          </h1>
          <p style={{ color: '#606060', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }}>Here's what's happening in your workspace</p>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        {stats.map(stat => (
          <div key={stat.label} style={{ padding: 24, borderRadius: 12, background: '#111111', border: '1px solid #1E1E1E' }}>
            {projectsLoading ? (
              <div style={{ height: 32, width: 60, background: '#1A1A1A', borderRadius: 6, marginBottom: 8 }} />
            ) : (
              <div style={{ color: '#FFFFFF', fontSize: 30, fontWeight: 700, fontFamily: 'DM Sans, sans-serif', marginBottom: 4 }}>{stat.value}</div>
            )}
            <div style={{ color: '#606060', fontSize: 13, fontFamily: 'DM Sans, sans-serif' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '60% 1fr', gap: 24, marginBottom: 24 }}>
        {/* Recent Projects */}
        <div>
          <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 12, fontFamily: 'DM Sans, sans-serif' }}>RECENT PROJECTS</div>
          <div style={{ borderRadius: 12, background: '#111111', border: '1px solid #1E1E1E', overflow: 'hidden' }}>
            {projectsLoading && [1, 2, 3].map(i => (
              <div key={i} style={{ padding: '12px 16px', borderBottom: '1px solid #1A1A1A' }}>
                <div style={{ height: 14, width: '60%', background: '#1A1A1A', borderRadius: 4 }} />
              </div>
            ))}
            {!projectsLoading && recent.length === 0 && (
              <div style={{ padding: '32px 16px', textAlign: 'center', color: '#606060', fontSize: 13 }}>
                No projects yet.{' '}
                <button onClick={() => navigate('/projects')} style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', textDecoration: 'underline', fontSize: 13 }}>Create one →</button>
              </div>
            )}
            {!projectsLoading && recent.map((p, i) => (
              <button key={p.id} onClick={() => navigate(`/projects/${p.slug}`)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '12px 16px', borderBottom: i < recent.length - 1 ? '1px solid #1A1A1A' : 'none', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ color: '#FFFFFF', fontSize: 14, fontFamily: 'DM Sans, sans-serif' }}>{p.title}</span>
                  <span style={{ padding: '2px 8px', borderRadius: 6, background: '#1A1A1A', border: '1px solid #2A2A2A', color: '#808080', fontSize: 11 }}>{p.category}</span>
                  <span style={{ padding: '2px 8px', borderRadius: 6, background: '#1A1A1A', border: '1px solid #2A2A2A', color: '#808080', fontSize: 11 }}>{p.difficulty}</span>
                </div>
                <span style={{ color: '#505050', fontSize: 12 }}>{new Date(p.updatedAt).toLocaleDateString()}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Pinned */}
        <div>
          <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 12 }}>PINNED</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {projectsLoading && [1, 2, 3].map(i => (
              <div key={i} style={{ height: 60, borderRadius: 10, background: '#111111', border: '1px solid #1E1E1E' }} />
            ))}
            {!projectsLoading && pinned.length === 0 && (
              <div style={{ padding: '20px 16px', textAlign: 'center', color: '#606060', fontSize: 13 }}>Bookmark projects to pin them here</div>
            )}
            {!projectsLoading && pinned.map(p => (
              <button key={p.id} onClick={() => navigate(`/projects/${p.slug}`)}
                style={{ padding: '12px 16px', borderRadius: 10, background: '#111111', border: '1px solid #1E1E1E', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ color: '#FFFFFF', fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{p.title}</div>
                  <div style={{ color: '#606060', fontSize: 12 }}>{p.category}</div>
                </div>
                <ArrowRight size={14} style={{ color: '#505050' }} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ borderRadius: 12, padding: 24, background: '#111111', border: '1px solid #1E1E1E' }}>
        <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 16 }}>QUICK ACTIONS</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/projects')}
            style={{ padding: '10px 20px', background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            + New Project
          </button>
          <button onClick={() => navigate('/explore')}
            style={{ padding: '10px 20px', background: 'transparent', color: '#FFFFFF', border: '1px solid #262626', borderRadius: 8, fontSize: 14, cursor: 'pointer' }}>
            Explore Community
          </button>
          <button onClick={() => navigate('/experiments')}
            style={{ padding: '10px 20px', background: 'transparent', color: '#FFFFFF', border: '1px solid #262626', borderRadius: 8, fontSize: 14, cursor: 'pointer' }}>
            View Experiments
          </button>
        </div>
      </div>
    </div>
  );
}
