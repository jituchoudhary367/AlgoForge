import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, X, Loader2, Plus } from 'lucide-react';
import { projectsApi } from '../../api/projects.api';
import { collaboratorsApi } from '../../api/collaborators.api';
import { EmptyState } from './shared/EmptyState';
import { LoadingSkeleton } from './shared/LoadingSkeleton';
import toast from 'react-hot-toast';

export function Collaborations() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [inviteProjectId, setInviteProjectId] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');

  const { data: projectsRes, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectsApi.getProjects(),
  });

  const allProjects: Array<{
    id: string; slug: string; title: string; visibility: string;
    owner?: { id: string; name: string; username: string };
    collaborators?: Array<{ id: string; name: string; role: string }>;
    isOwner?: boolean; myRole?: string; updatedAt: string;
  }> = projectsRes?.data?.data ?? projectsRes?.data?.projects ?? [];

  // Split by "shared with me" vs "my shared projects"
  const sharedWithMe = allProjects.filter(p => !p.isOwner && p.myRole);
  const myShared = allProjects.filter(p => p.isOwner && (p.collaborators?.length ?? 0) > 0);

  const inviteMutation = useMutation({
    mutationFn: () => collaboratorsApi.inviteCollaborator(inviteProjectId!, { email: inviteEmail, role: inviteRole }),
    onSuccess: () => {
      toast.success(`Invite sent to ${inviteEmail}`);
      setInviteEmail('');
    },
    onError: (err: unknown) => {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to send invite');
    },
  });

  return (
    <div style={{ padding: 24, fontFamily: 'DM Sans, sans-serif' }}>
      <h1 style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Collaborations</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '65% 1fr', gap: 24 }}>
        <div>
          {/* Shared with me */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 16 }}>SHARED WITH ME</div>
            {isLoading && [1, 2].map(i => <div key={i} style={{ height: 80, borderRadius: 12, background: '#111111', border: '1px solid #1E1E1E', marginBottom: 12 }}><LoadingSkeleton height={80} /></div>)}
            {!isLoading && sharedWithMe.length === 0 && (
              <EmptyState title="No shared projects" description="When someone invites you to collaborate, they'll appear here." />
            )}
            {!isLoading && sharedWithMe.map(p => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, padding: 16, background: '#111111', border: '1px solid #1E1E1E', marginBottom: 12 }}>
                <div>
                  <h3 style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 500, marginBottom: 6 }}>{p.title}</h3>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ color: '#606060', fontSize: 12 }}>by {p.owner?.name}</span>
                    <span style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#808080', fontSize: 11 }}>{p.myRole}</span>
                  </div>
                  <span style={{ color: '#505050', fontSize: 12 }}>Updated {new Date(p.updatedAt).toLocaleDateString()}</span>
                </div>
                <button onClick={() => navigate(`/projects/${p.slug}`)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', border: '1px solid #262626', borderRadius: 8, background: 'transparent', color: '#FFFFFF', fontSize: 13, cursor: 'pointer' }}>
                  Open <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>

          {/* My shared projects */}
          <div>
            <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 16 }}>MY SHARED PROJECTS</div>
            {!isLoading && myShared.length === 0 && (
              <EmptyState title="No shared projects" description="Share your projects to collaborate with others." />
            )}
            {!isLoading && myShared.map(p => (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, padding: 16, background: '#111111', border: '1px solid #1E1E1E', marginBottom: 12 }}>
                <div>
                  <h3 style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 500, marginBottom: 6 }}>{p.title}</h3>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ color: '#606060', fontSize: 12 }}>{p.collaborators?.length ?? 0} collaborators</span>
                    <span style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#808080', fontSize: 11 }}>{p.visibility}</span>
                  </div>
                  <span style={{ color: '#505050', fontSize: 12 }}>Updated {new Date(p.updatedAt).toLocaleDateString()}</span>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={() => setInviteProjectId(p.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', border: '1px solid #262626', borderRadius: 8, background: 'transparent', color: '#A0A0A0', fontSize: 13, cursor: 'pointer' }}>
                    <Plus size={13} /> Invite
                  </button>
                  <button onClick={() => navigate(`/projects/${p.slug}`)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', border: '1px solid #262626', borderRadius: 8, background: 'transparent', color: '#FFFFFF', fontSize: 13, cursor: 'pointer' }}>
                    Open <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Invite panel */}
        <div>
          <div style={{ borderRadius: 12, padding: 20, background: '#111111', border: '1px solid #1E1E1E' }}>
            <div style={{ color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', marginBottom: 16 }}>
              {inviteProjectId ? 'INVITE COLLABORATOR' : 'INVITE COLLABORATOR'}
            </div>
            {!inviteProjectId ? (
              <p style={{ color: '#606060', fontSize: 13, lineHeight: 1.6 }}>Select "Invite" on a project to send collaboration invites.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ color: '#A0A0A0', fontSize: 13 }}>{allProjects.find(p => p.id === inviteProjectId)?.title}</span>
                  <button onClick={() => setInviteProjectId(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#505050' }}><X size={14} /></button>
                </div>
                <input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="Enter email address"
                  style={{ height: 40, padding: '0 12px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#FFFFFF', fontSize: 14, outline: 'none' }}
                />
                <select value={inviteRole} onChange={e => setInviteRole(e.target.value)}
                  style={{ height: 40, padding: '0 12px', background: '#0D0D0D', border: '1px solid #262626', borderRadius: 8, color: '#A0A0A0', fontSize: 14, outline: 'none' }}>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                  <option value="commenter">Commenter</option>
                </select>
                <button onClick={() => inviteMutation.mutate()} disabled={inviteMutation.isPending || !inviteEmail}
                  style={{ height: 40, background: '#FFFFFF', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {inviteMutation.isPending && <Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} />}
                  Send Invite
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
