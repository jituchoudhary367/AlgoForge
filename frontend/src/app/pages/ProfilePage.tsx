import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import client from '../../api/client';
import { LoadingSkeleton } from '../components/shared/LoadingSkeleton';
import { useAuthStore } from '../../store/authStore';

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const currentUser = useAuthStore(state => state.user);
  const isOwner = !!currentUser && currentUser.username === username;
  const [tab, setTab] = useState<'projects' | 'activity'>('projects');

  const { data, isLoading } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => client.get(`/users/${username}`),
    enabled: !!username,
    staleTime: 0,   // always refetch on navigate — ensures deleted projects disappear immediately
  });

  const profile = data?.data?.data ?? data?.data;

  if (isLoading) {
    return (
      <div style={{ padding: 24, fontFamily: 'DM Sans, sans-serif' }}>
        <div style={{ display: 'flex', gap: 24, marginBottom: 32 }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#1A1A1A' }} />
          <div style={{ flex: 1 }}>
            <LoadingSkeleton width="40%" height={20} />
            <div style={{ marginTop: 10 }}><LoadingSkeleton width="25%" height={14} /></div>
            <div style={{ marginTop: 10 }}><LoadingSkeleton width="60%" height={12} /></div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) return (
    <div style={{ padding: 24, color: '#A0A0A0', fontFamily: 'DM Sans, sans-serif' }}>
      User not found.
    </div>
  );

  const projects = profile.projects ?? [];
  const stats = [
    { label: 'Projects', value: profile.stats?.projects ?? projects.length },
    { label: 'Forks received', value: profile.stats?.forks ?? 0 },
    { label: 'Upvotes received', value: profile.stats?.upvotes ?? 0 },
    { label: 'Collaborations', value: profile.stats?.collaborations ?? 0 },
  ];

  return (
    <div style={{ padding: 24, fontFamily: 'DM Sans, sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', gap: 24, marginBottom: 32, alignItems: 'flex-start' }}>
        {profile.avatar ? (
          <img src={profile.avatar} style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '2px solid #262626' }} />
        ) : (
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#262626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, color: '#A0A0A0', fontWeight: 600, border: '2px solid #1E1E1E', flexShrink: 0 }}>
            {profile.name?.[0]?.toUpperCase() ?? '?'}
          </div>
        )}
        <div style={{ flex: 1 }}>
          <h1 style={{ color: '#FFFFFF', fontSize: 24, fontWeight: 700, marginBottom: 4 }}>{profile.name}</h1>
          <div style={{ color: '#606060', fontSize: 14, marginBottom: 4 }}>@{profile.username}</div>
          {profile.email && <div style={{ color: '#808080', fontSize: 13, marginBottom: 10 }}>{profile.email}</div>}
          {profile.bio && <p style={{ color: '#A0A0A0', fontSize: 14, lineHeight: 1.6, maxWidth: 560 }}>{profile.bio}</p>}
          <div style={{ display: 'flex', gap: 20, marginTop: 14 }}>
            {stats.map(s => (
              <div key={s.label}>
                <div style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 700 }}>{s.value}</div>
                <div style={{ color: '#606060', fontSize: 12 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #1A1A1A', marginBottom: 24 }}>
        {(['projects', 'activity'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: '10px 20px', background: 'none', border: 'none', cursor: 'pointer', color: tab === t ? '#FFFFFF' : '#606060', fontSize: 14, fontWeight: tab === t ? 600 : 400, borderBottom: `2px solid ${tab === t ? '#FFFFFF' : 'transparent'}`, transition: 'all 0.2s', textTransform: 'capitalize' }}>
            {t}
          </button>
        ))}
      </div>

      {/* Projects tab */}
      {tab === 'projects' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {projects.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40, color: '#606060', fontSize: 14 }}>No public projects yet.</div>
          )}
          {projects.map((p: { id: string; slug: string; title: string; description: string; category: string; tags: string[]; upvoteCount: number; forkCount: number }) => (
            <div
              key={p.id}
              onClick={() => navigate(isOwner ? `/projects/${p.slug}` : `/explore/${p.slug}`)}
              style={{ display: 'block', padding: 18, borderRadius: 12, background: '#111111', border: '1px solid #1E1E1E', cursor: 'pointer' }}
            >
              <div style={{ fontSize: 11, color: '#505050', marginBottom: 8 }}>{p.category}</div>
              <h3 style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 600, marginBottom: 8 }}>{p.title}</h3>
              <p style={{ color: '#808080', fontSize: 13, lineHeight: 1.5, marginBottom: 12 }}>{p.description}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(p.tags || []).slice(0, 3).map((t: string) => (
                  <span key={t} style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 4, color: '#808080', fontSize: 11 }}>{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Activity tab */}
      {tab === 'activity' && (
        <div>
          {(profile.activity ?? []).length === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: '#606060', fontSize: 14 }}>No recent activity.</div>
          )}
          {(profile.activity ?? []).map((a: { id: string; type: string; description: string; createdAt: string }) => (
            <div key={a.id} style={{ display: 'flex', gap: 14, padding: '14px 0', borderBottom: '1px solid #1A1A1A' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#FFFFFF', marginTop: 6, flexShrink: 0 }} />
              <div>
                <div style={{ color: '#FFFFFF', fontSize: 14 }}>{a.description}</div>
                <div style={{ color: '#606060', fontSize: 12, marginTop: 4 }}>{new Date(a.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
