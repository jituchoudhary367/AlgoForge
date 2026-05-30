import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Shield, Users, FolderOpen, CheckCircle, XCircle, Clock } from 'lucide-react';
import { adminApi } from '../../api/admin.api';
import { LoadingSkeleton } from '../components/shared/LoadingSkeleton';
import toast from 'react-hot-toast';

type AdminTab = 'overview' | 'users' | 'projects' | 'changes' | 'audit' | 'permissions' | 'moderated';

export function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('overview');
  const qc = useQueryClient();

  const { data: dashData, isLoading: dashLoading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => adminApi.getDashboard(),
    enabled: tab === 'overview',
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => adminApi.getUsers(),
    enabled: tab === 'users',
  });

  const { data: projectsData, isLoading: projLoading } = useQuery({
    queryKey: ['admin', 'projects'],
    queryFn: () => adminApi.getAdminProjects(),
    enabled: tab === 'projects',
  });

  const { data: changesData, isLoading: changesLoading } = useQuery({
    queryKey: ['admin', 'changes'],
    queryFn: () => adminApi.getPendingChanges(),
    enabled: tab === 'changes',
  });

  const { data: auditData, isLoading: auditLoading } = useQuery({
    queryKey: ['admin', 'audit'],
    queryFn: () => adminApi.getAuditLog(),
    enabled: tab === 'audit',
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => adminApi.approveChange(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'changes'] }); toast.success('Change approved'); },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => adminApi.rejectChange(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'changes'] }); toast.success('Change rejected'); },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) => adminApi.updateUser(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'users'] }); toast.success('User updated'); },
  });

  const { data: permUsersData, isLoading: permLoading } = useQuery({
    queryKey: ['admin', 'permissions'],
    queryFn: () => adminApi.getPermissionUsers(),
    enabled: tab === 'permissions',
  });

  const { data: modProjectsData, isLoading: modLoading } = useQuery({
    queryKey: ['admin', 'moderated'],
    queryFn: () => adminApi.getModeratedProjects(),
    enabled: tab === 'moderated',
  });

  const grantPermMutation = useMutation({
    mutationFn: (data: { userId: string, scope: string }) => adminApi.grantPermission(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'permissions'] }); toast.success('Permission granted'); },
  });

  const revokePermMutation = useMutation({
    mutationFn: (id: string) => adminApi.revokePermission(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'permissions'] }); toast.success('Permission revoked'); },
  });

  const showProjectMutation = useMutation({
    mutationFn: (id: string) => adminApi.moderateProject(id, { action: 'show' }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin', 'moderated'] }); toast.success('Project restored to explore'); },
  });

  const dash = dashData?.data?.data ?? dashData?.data ?? {};
  const users = usersData?.data?.data ?? usersData?.data?.users ?? [];
  const adminProjects = projectsData?.data?.data ?? projectsData?.data?.projects ?? [];
  const changes = changesData?.data?.data ?? changesData?.data?.changes ?? [];
  const auditLog = auditData?.data?.data ?? auditData?.data?.logs ?? [];
  const permUsers = permUsersData?.data ?? [];
  const modProjects = modProjectsData?.data ?? [];

  const TABS: [AdminTab, string][] = [
    ['overview', 'Overview'],
    ['users', 'Users'],
    ['projects', 'Projects'],
    ['changes', 'Pending Changes'],
    ['audit', 'Audit Log'],
    ['permissions', 'Permissions'],
    ['moderated', 'Moderated Projects'],
  ];

  return (
    <div style={{ padding: 24, fontFamily: 'DM Sans, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
        <Shield size={20} style={{ color: '#FF6B6B' }} />
        <h1 style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 700 }}>Admin Panel</h1>
      </div>

      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #1A1A1A', marginBottom: 24 }}>
        {TABS.map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            style={{ padding: '10px 20px', background: 'none', border: 'none', cursor: 'pointer', color: tab === key ? '#FFFFFF' : '#606060', fontSize: 14, fontWeight: tab === key ? 600 : 400, borderBottom: `2px solid ${tab === key ? '#FFFFFF' : 'transparent'}` }}>
            {label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        dashLoading ? <LoadingSkeleton height={100} count={3} /> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {[
              ['Total Users', dash.users ?? 0, '#A0D0FF'],
              ['Total Projects', dash.projects ?? 0, '#A0FFA0'],
              ['Experiments Run', dash.experiments ?? 0, '#FFD080'],
              ['Active Today', dash.sessions ?? 0, '#FF8080'],
            ].map(([label, value, color]) => (
              <div key={String(label)} style={{ padding: 24, borderRadius: 12, background: '#111111', border: '1px solid #1E1E1E' }}>
                <div style={{ color: String(color), fontSize: 32, fontWeight: 700, marginBottom: 6 }}>{value}</div>
                <div style={{ color: '#606060', fontSize: 13 }}>{label}</div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Users */}
      {tab === 'users' && (
        usersLoading ? <LoadingSkeleton height={40} count={5} /> : (
          <div style={{ borderRadius: 12, overflow: 'hidden', background: '#111111', border: '1px solid #1E1E1E' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#0D0D0D' }}>
                  {['USER', 'EMAIL', 'ROLE', 'JOINED', 'ACTIONS'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u: { id: string; name: string; username: string; email: string; role: string; createdAt: string }) => (
                  <tr key={u.id} style={{ borderTop: '1px solid #1A1A1A' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ color: '#FFFFFF', fontSize: 14 }}>{u.name}</div>
                      <div style={{ color: '#606060', fontSize: 12 }}>@{u.username}</div>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#A0A0A0', fontSize: 13 }}>{u.email}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <select value={u.role}
                        onChange={e => updateUserMutation.mutate({ id: u.id, data: { role: e.target.value } })}
                        style={{ padding: '3px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#A0A0A0', fontSize: 12, outline: 'none', cursor: 'pointer' }}>
                        <option value="user">User</option>
                        <option value="moderator">Moderator</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#606060', fontSize: 13 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <button onClick={() => adminApi.deleteUser(u.id).then(() => { qc.invalidateQueries({ queryKey: ['admin', 'users'] }); toast.success('User deleted'); })}
                        style={{ padding: '4px 10px', background: 'transparent', border: '1px solid #3A1A1A', borderRadius: 6, color: '#FF6B6B', fontSize: 12, cursor: 'pointer' }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* Pending Changes */}
      {tab === 'changes' && (
        changesLoading ? <LoadingSkeleton height={60} count={3} /> : (
          <div>
            {changes.length === 0 && (
              <div style={{ padding: 40, textAlign: 'center', color: '#606060', fontSize: 14 }}>No pending changes to review.</div>
            )}
            {changes.map((c: { id: string; project: { title: string }; user: { name: string }; section: string; status: string; proposedAt: string }) => (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 12, background: '#111111', border: '1px solid #1E1E1E', marginBottom: 12 }}>
                <div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 500 }}>{c.project?.title}</span>
                    <span style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#808080', fontSize: 11, textTransform: 'capitalize' }}>{c.section}</span>
                  </div>
                  <div style={{ color: '#606060', fontSize: 13 }}>by {c.user?.name}</div>
                  <div style={{ color: '#505050', fontSize: 12, marginTop: 4 }}>Proposed {new Date(c.proposedAt).toLocaleDateString()}</div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={() => rejectMutation.mutate(c.id)} disabled={rejectMutation.isPending}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', border: '1px solid #3A1A1A', borderRadius: 8, background: 'transparent', color: '#FF6B6B', fontSize: 13, cursor: 'pointer' }}>
                    <XCircle size={14} /> Reject
                  </button>
                  <button onClick={() => approveMutation.mutate(c.id)} disabled={approveMutation.isPending}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', border: '1px solid #1A3A1A', borderRadius: 8, background: 'transparent', color: '#4CAF50', fontSize: 13, cursor: 'pointer' }}>
                    <CheckCircle size={14} /> Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Audit Log */}
      {tab === 'audit' && (
        auditLoading ? <LoadingSkeleton height={40} count={5} /> : (
          <div style={{ borderRadius: 12, overflow: 'hidden', background: '#111111', border: '1px solid #1E1E1E' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#0D0D0D' }}>
                  {['ACTION', 'USER', 'RESOURCE', 'TIMESTAMP'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: '#505050', fontSize: 11, letterSpacing: '0.07em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {auditLog.map((l: { id: string; action: string; user?: { name: string }; resource?: string; createdAt: string }) => (
                  <tr key={l.id} style={{ borderTop: '1px solid #1A1A1A' }}>
                    <td style={{ padding: '10px 16px', color: '#FFFFFF', fontSize: 13 }}>{l.action}</td>
                    <td style={{ padding: '10px 16px', color: '#A0A0A0', fontSize: 13 }}>{l.user?.name ?? '—'}</td>
                    <td style={{ padding: '10px 16px', color: '#A0A0A0', fontSize: 13 }}>{l.resource ?? '—'}</td>
                    <td style={{ padding: '10px 16px', color: '#606060', fontSize: 13 }}>{new Date(l.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === 'projects' && (
        projLoading ? <LoadingSkeleton height={40} count={5} /> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {adminProjects.map((p: { id: string; title: string; category: string; visibility: string; upvoteCount: number }) => (
              <div key={p.id} style={{ padding: 18, borderRadius: 12, background: '#111111', border: '1px solid #1E1E1E' }}>
                <h3 style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 500, marginBottom: 8 }}>{p.title}</h3>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                  <span style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#808080', fontSize: 11 }}>{p.category}</span>
                  <span style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#808080', fontSize: 11 }}>{p.visibility}</span>
                  <span style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 6, color: '#808080', fontSize: 11 }}>▲ {p.upvoteCount ?? 0}</span>
                </div>
                
                <div style={{ display: 'flex', gap: 8, borderTop: '1px solid #1A1A1A', paddingTop: 12 }}>
                  <button 
                    onClick={() => {
                      const action = p.visibility === 'public' ? 'hide' : 'show';
                      adminApi.moderateProject(p.id, { action }).then(() => {
                        qc.invalidateQueries({ queryKey: ['admin', 'projects'] });
                        toast.success(`Project ${action === 'hide' ? 'hidden' : 'shown'}`);
                      });
                    }}
                    style={{ 
                      flex: 1,
                      padding: '6px 0',
                      background: p.visibility === 'public' ? '#1A1A1A' : '#1A3A1A',
                      border: '1px solid #2A2A2A',
                      borderRadius: 6,
                      color: p.visibility === 'public' ? '#A0A0A0' : '#4CAF50',
                      fontSize: 12,
                      cursor: 'pointer'
                    }}
                  >
                    {p.visibility === 'public' ? 'Hide from Explore' : 'Show on Explore'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Permissions */}
      {tab === 'permissions' && (
        permLoading ? <LoadingSkeleton height={40} count={5} /> : (
          <div style={{ borderRadius: 12, overflow: 'hidden', background: '#111111', border: '1px solid #1E1E1E' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#0D0D0D' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em' }}>USER</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em' }}>ACTIVE SCOPES</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', color: '#505050', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {permUsers.map((u: any) => (
                  <tr key={u.id} style={{ borderTop: '1px solid #1A1A1A' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ color: '#FFFFFF', fontSize: 14 }}>{u.name}</div>
                      <div style={{ color: '#606060', fontSize: 12 }}>@{u.username}</div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {u.contentPermissions.map((cp: any) => (
                          <span key={cp.id} style={{ padding: '2px 8px', background: '#1A1A1A', border: '1px solid #2A2A2A', borderRadius: 4, color: '#A0A0A0', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                            {cp.scope}
                            <button onClick={() => revokePermMutation.mutate(cp.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: '0 4px' }}>×</button>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {['learning_write', 'roadmap_write', 'explore_moderate'].map(scope => {
                            if (u.contentPermissions.find((p:any) => p.scope === scope)) return null;
                            return <button key={scope} onClick={() => grantPermMutation.mutate({ userId: u.id, scope })} style={{ padding: '4px 10px', background: 'transparent', border: '1px solid #2A2A2A', borderRadius: 6, color: '#A0FFA0', fontSize: 11, cursor: 'pointer' }}>+ {scope}</button>
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* Moderated Projects */}
      {tab === 'moderated' && (
        modLoading ? <LoadingSkeleton height={40} count={5} /> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {modProjects.length === 0 && <div style={{ color: '#606060', gridColumn: '1 / -1' }}>No moderated projects found.</div>}
            {modProjects.map((p: any) => (
              <div key={p.id} style={{ padding: 18, borderRadius: 12, background: '#111111', border: '1px solid #1E1E1E', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 500, marginBottom: 8 }}>{p.title}</h3>
                <div style={{ color: '#EF4444', fontSize: 12, marginBottom: 16, padding: 8, background: '#1A0D0D', borderRadius: 6, flex: 1 }}>Hide Reason: {p.moderatedReason || 'Unknown'}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#606060', fontSize: 12 }}>by @{p.user?.username}</span>
                  <button onClick={() => showProjectMutation.mutate(p.id)} style={{ padding: '6px 12px', background: '#FFFFFF', color: '#000', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Restore to Explore</button>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
