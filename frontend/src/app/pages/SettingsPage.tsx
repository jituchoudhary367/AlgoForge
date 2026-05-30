import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { settingsApi } from '../../api/settings.api';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

type SettingsTab = 'appearance' | 'editor' | 'notifications' | 'privacy' | 'security' | 'account';

export function SettingsPage() {
  const [tab, setTab] = useState<SettingsTab>('appearance');
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);

  const { data } = useQuery({
    queryKey: ['settings'],
    queryFn: () => settingsApi.getSettings(),
  });
  const settings = data?.data?.data ?? data?.data ?? {};

  const [theme, setTheme] = useState(settings.theme ?? 'dark');
  const [fontSize, setFontSize] = useState(settings.fontSize ?? 14);
  const [tabSize, setTabSize] = useState(settings.tabSize ?? 2);
  const [keybindings, setKeybindings] = useState(settings.keybindings ?? 'vscode');
  const [notifyPublicProjects, setNotifyPublicProjects] = useState(settings.notifications?.public_projects ?? true);
  
  // Sync when data loads
  useEffect(() => {
    if (data) {
      const s = data.data?.data ?? data.data ?? {};
      if (s.theme) setTheme(s.theme);
      if (s.fontSize) setFontSize(s.fontSize);
      if (s.tabSize) setTabSize(s.tabSize);
      if (s.keybindings) setKeybindings(s.keybindings);
    }
  }, [data]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  const { data: sessionsData } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => settingsApi.getSessions(),
    enabled: tab === 'security',
  });
  const sessions = sessionsData?.data?.data ?? sessionsData?.data?.sessions ?? [];

  const appearanceMutation = useMutation({
    mutationFn: () => settingsApi.updateAppearance({ theme }),
    onSuccess: () => toast.success('Appearance updated'),
  });

  const editorMutation = useMutation({
    mutationFn: () => settingsApi.updateEditor({ fontSize, tabSize, keybindings }),
    onSuccess: () => toast.success('Editor settings updated'),
  });

  const notificationsMutation = useMutation({
    mutationFn: () => settingsApi.updateNotifications({ public_projects: notifyPublicProjects }),
    onSuccess: () => toast.success('Notification settings updated'),
  });

  const changePwMutation = useMutation({
    mutationFn: () => settingsApi.changePassword({ currentPassword: currentPw, newPassword: newPw, confirmPassword: confirmPw }),
    onSuccess: () => { toast.success('Password changed!'); setCurrentPw(''); setNewPw(''); setConfirmPw(''); },
    onError: (err: unknown) => toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed'),
  });

  const revokeSessionMutation = useMutation({
    mutationFn: (id: string) => settingsApi.revokeSession(id),
    onSuccess: () => toast.success('Session revoked'),
  });

  const deleteAccountMutation = useMutation({
    mutationFn: () => settingsApi.deleteAccount({ password: currentPw, confirmation: deleteConfirm }),
    onSuccess: () => { logout(); },
    onError: (err: unknown) => toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed'),
  });

  const TABS: [SettingsTab, string][] = [
    ['appearance', 'Appearance'],
    ['editor', 'Code Editor'],
    ['notifications', 'Notifications'],
    ['privacy', 'Privacy'],
    ['security', 'Security'],
    ['account', 'Account'],
  ];

  return (
    <div style={{ padding: 24, fontFamily: 'DM Sans, sans-serif' }}>
      <h1 style={{ color: 'var(--foreground)', fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Settings</h1>

      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #1A1A1A', marginBottom: 28 }}>
        {TABS.map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            style={{ padding: '10px 20px', background: 'none', border: 'none', cursor: 'pointer', color: tab === key ? 'var(--foreground)' : 'var(--muted-foreground)', fontSize: 14, fontWeight: tab === key ? 600 : 400, borderBottom: `2px solid ${tab === key ? 'var(--foreground)' : 'transparent'}` }}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'appearance' && (
        <div style={{ maxWidth: 520 }}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ color: 'var(--secondary-foreground)', fontSize: 13, marginBottom: 10 }}>Theme</div>
            <div style={{ display: 'flex', gap: 12 }}>
              {['dark', 'light', 'system'].map(t => (
                <button key={t} onClick={() => setTheme(t)}
                  style={{ padding: '8px 20px', border: `1px solid ${theme === t ? 'var(--foreground)' : 'var(--border)'}`, borderRadius: 8, background: theme === t ? 'var(--border)' : 'transparent', color: theme === t ? 'var(--foreground)' : 'var(--muted-foreground)', fontSize: 14, cursor: 'pointer', textTransform: 'capitalize' }}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <button onClick={() => appearanceMutation.mutate()} disabled={appearanceMutation.isPending}
            style={{ padding: '10px 24px', background: 'var(--foreground)', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
            {appearanceMutation.isPending && <Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} />} Save Appearance
          </button>
        </div>
      )}

      {tab === 'editor' && (
        <div style={{ maxWidth: 520 }}>
          {[['Font Size', fontSize, setFontSize, 10, 24] as const, ['Tab Size', tabSize, setTabSize, 2, 8] as const].map(([label, value, setter, min, max]) => (
            <div key={String(label)} style={{ marginBottom: 24 }}>
              <div style={{ color: 'var(--secondary-foreground)', fontSize: 13, marginBottom: 6 }}>{label}: {value}px</div>
              <input type="range" min={min} max={max} value={value} onChange={e => (setter as (v: number) => void)(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--foreground)' }} />
            </div>
          ))}
          <div style={{ marginBottom: 24 }}>
            <div style={{ color: 'var(--secondary-foreground)', fontSize: 13, marginBottom: 6 }}>Keybindings</div>
            <select value={keybindings} onChange={e => setKeybindings(e.target.value)}
              style={{ padding: '8px 14px', background: 'var(--card)', border: '1px solid #262626', borderRadius: 8, color: 'var(--foreground)', fontSize: 14, outline: 'none' }}>
              <option value="vscode">VSCode</option>
              <option value="vim">Vim</option>
              <option value="emacs">Emacs</option>
            </select>
          </div>
          <button onClick={() => editorMutation.mutate()} disabled={editorMutation.isPending}
            style={{ padding: '10px 24px', background: 'var(--foreground)', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            Save Editor Settings
          </button>
        </div>
      )}

      {tab === 'security' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
          <div style={{ maxWidth: 400 }}>
            <h3 style={{ color: 'var(--foreground)', fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Change Password</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {([['Current password', currentPw, setCurrentPw], ['New password', newPw, setNewPw], ['Confirm new password', confirmPw, setConfirmPw]] as const).map(([label, value, setter]) => (
                <div key={String(label)}>
                  <label style={{ display: 'block', fontSize: 13, color: 'var(--secondary-foreground)', marginBottom: 6 }}>{label}</label>
                  <div style={{ position: 'relative' }}>
                    <input type={showPw ? 'text' : 'password'} value={String(value)}
                      onChange={e => (setter as (v: string) => void)(e.target.value)}
                      style={{ width: '100%', height: 40, padding: '0 40px 0 12px', background: 'var(--card)', border: '1px solid #262626', borderRadius: 8, color: 'var(--foreground)', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                    />
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', display: 'flex' }}>
                      {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              ))}
              <button onClick={() => changePwMutation.mutate()} disabled={changePwMutation.isPending || !currentPw || !newPw || !confirmPw}
                style={{ height: 42, background: 'var(--foreground)', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                {changePwMutation.isPending && <Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} />} Update Password
              </button>
            </div>
          </div>

          <div>
            <h3 style={{ color: 'var(--foreground)', fontSize: 16, fontWeight: 600, marginBottom: 20 }}>Active Sessions</h3>
            {sessions.length === 0 && <div style={{ color: 'var(--muted-foreground)', fontSize: 14 }}>No active sessions found.</div>}
            {sessions.map((s: { id: string; device: string; ip: string; lastActive: string; current?: boolean }) => (
              <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderRadius: 10, background: 'var(--card)', border: '1px solid #1E1E1E', marginBottom: 10 }}>
                <div>
                  <div style={{ color: 'var(--foreground)', fontSize: 14, marginBottom: 4 }}>{s.device} {s.current && <span style={{ color: '#4CAF50', fontSize: 11 }}>(current)</span>}</div>
                  <div style={{ color: 'var(--muted-foreground)', fontSize: 12 }}>{s.ip} · {new Date(s.lastActive).toLocaleDateString()}</div>
                </div>
                {!s.current && (
                  <button onClick={() => revokeSessionMutation.mutate(s.id)}
                    style={{ padding: '4px 12px', border: '1px solid #3A1A1A', borderRadius: 6, background: 'transparent', color: '#FF6B6B', fontSize: 12, cursor: 'pointer' }}>
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'account' && (
        <div style={{ maxWidth: 480 }}>
          <h3 style={{ color: '#FF4545', fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Danger Zone</h3>
          <p style={{ color: '#808080', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
            Deleting your account is permanent and cannot be undone. All your projects, experiments, and data will be permanently removed.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 20, border: '1px solid #3A1A1A', borderRadius: 10, background: '#1A0A0A' }}>
            <input type="password" placeholder="Enter your password" value={currentPw} onChange={e => setCurrentPw(e.target.value)}
              style={{ height: 40, padding: '0 12px', background: 'var(--card)', border: '1px solid #3A1A1A', borderRadius: 8, color: 'var(--foreground)', fontSize: 14, outline: 'none' }} />
            <input type="text" placeholder={`Type DELETE to confirm`} value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)}
              style={{ height: 40, padding: '0 12px', background: 'var(--card)', border: '1px solid #3A1A1A', borderRadius: 8, color: 'var(--foreground)', fontSize: 14, outline: 'none' }} />
            <button onClick={() => deleteAccountMutation.mutate()} disabled={deleteAccountMutation.isPending || deleteConfirm !== 'DELETE'}
              style={{ height: 42, background: '#FF4545', color: 'var(--foreground)', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', opacity: deleteConfirm !== 'DELETE' ? 0.5 : 1 }}>
              {deleteAccountMutation.isPending ? 'Deleting...' : 'Delete my account'}
            </button>
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div style={{ maxWidth: 520 }}>
          <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: 'var(--card)', border: '1px solid #1E1E1E', borderRadius: 8 }}>
            <div>
              <div style={{ color: 'var(--foreground)', fontSize: 14, fontWeight: 500, marginBottom: 4 }}>Public Project Alerts</div>
              <div style={{ color: 'var(--muted-foreground)', fontSize: 13 }}>Receive real-time notifications when someone publishes a new public project.</div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input type="checkbox" checked={notifyPublicProjects} onChange={e => setNotifyPublicProjects(e.target.checked)} style={{ width: 18, height: 18, accentColor: 'var(--foreground)' }} />
            </label>
          </div>
          <button onClick={() => notificationsMutation.mutate()} disabled={notificationsMutation.isPending}
            style={{ padding: '10px 24px', background: 'var(--foreground)', color: '#000000', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            Save Notifications
          </button>
        </div>
      )}

      {tab === 'privacy' && (
        <div style={{ maxWidth: 480, color: 'var(--secondary-foreground)', fontSize: 14 }}>
          <p>Privacy settings will be loaded from the server. Coming soon.</p>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
