import { ReactNode, useState, useRef, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, FolderOpen, Search, FlaskConical, Tag, Users, Settings, Bell, LogOut, ChevronDown, X, Map, BookOpen } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useNotifications } from '../../socket/useNotifications';
import { authApi } from '../../api/auth.api';
import { searchApi } from '../../api/search.api';
import toast from 'react-hot-toast';

interface LayoutProps { children?: ReactNode; }

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications(user?.id);

  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState<unknown[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notifsRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { icon: Home, label: 'Dashboard', path: '/dashboard' },
    { icon: FolderOpen, label: 'My Projects', path: '/projects' },
    { icon: Search, label: 'Explore', path: '/explore' },
    { icon: FlaskConical, label: 'Experiments', path: '/experiments' },
    { icon: Map, label: 'Roadmap', path: '/roadmap' },
    { icon: BookOpen, label: 'Learning', path: '/learning' },
    { icon: Users, label: 'Collaborations', path: '/collaborations' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifsRef.current && !notifsRef.current.contains(e.target as Node)) setShowNotifs(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (v: string) => {
    setSearchQ(v);
    clearTimeout(searchTimer.current);
    if (!v.trim()) { setSearchResults(null); return; }
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchApi.search(v);
        setSearchResults(res.data.data ?? res.data.results ?? []);
      } catch { setSearchResults([]); }
      finally { setSearching(false); }
    }, 300);
  };

  const handleLogout = async () => {
    if (!window.confirm('Are you sure you want to sign out?')) return;
    try { await authApi.logout(); } catch { }
    logout();
    toast.success('Signed out');
  };

  const breadcrumb = (() => {
    const p = location.pathname;
    if (p === '/dashboard') return 'Dashboard';
    if (p === '/projects') return 'My Projects';
    if (p.startsWith('/projects/')) return 'Project Workspace';
    if (p === '/explore') return 'Explore';
    if (p.startsWith('/explore/')) return 'Explore / Project';
    if (p === '/experiments') return 'Experiments';
    if (p === '/experiments') return 'Experiments';
    if (p === '/roadmap') return 'Learning Roadmap';
    if (p.startsWith('/learning/')) return 'Learning Topic';
    if (p === '/collaborations') return 'Collaborations';
    if (p === '/settings') return 'Settings';
    if (p === '/admin') return 'Admin';
    if (p.startsWith('/profile/')) return 'Profile';
    return '';
  })();

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--background)', fontFamily: 'DM Sans, sans-serif' }}>
      {/* Sidebar */}
      <aside style={{ width: 220, flexShrink: 0, display: 'flex', flexDirection: 'column', background: 'var(--sidebar)', borderRight: '1px solid #1A1A1A' }}>
        <div style={{ height: 56, display: 'flex', alignItems: 'center', paddingLeft: 20, borderBottom: '1px solid #1A1A1A' }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--foreground)' }}>AlgoForge</span>
        </div>
        <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
          {navItems.map(({ icon: Icon, label, path }) => {
            const active = location.pathname === path || (path !== '/dashboard' && location.pathname.startsWith(path));
            return (
              <Link key={path} to={path}
                style={{ display: 'flex', alignItems: 'center', gap: 10, height: 38, paddingLeft: 12, borderRadius: 8, marginBottom: 2, textDecoration: 'none', position: 'relative', transition: 'background 0.15s', background: active ? 'var(--accent)' : 'transparent', color: active ? 'var(--foreground)' : 'var(--muted-foreground)', fontSize: 14 }}>
                {active && <div style={{ position: 'absolute', left: 0, top: '20%', bottom: '20%', width: 2, borderRadius: 1, background: 'var(--foreground)' }} />}
                <Icon size={16} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
        {/* User section */}
        <div style={{ padding: '12px 8px', borderTop: '1px solid #1A1A1A' }}>
          {user?.role === 'admin' && (
            <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: 10, height: 36, paddingLeft: 12, borderRadius: 8, marginBottom: 4, textDecoration: 'none', color: '#A06060', fontSize: 13 }}>
              Admin Panel
            </Link>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px' }}>
            {user?.avatar ? (
              <img src={user.avatar} style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: 'var(--secondary-foreground)', fontWeight: 600 }}>
                {user?.name?.[0]?.toUpperCase() ?? '?'}
              </div>
            )}
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ color: 'var(--foreground)', fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name ?? 'User'}</div>
              <div style={{ color: 'var(--muted-foreground)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email ?? ''}</div>
            </div>
            <button onClick={handleLogout} title="Sign out"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', display: 'flex', padding: 4 }}>
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <header style={{ height: 56, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', background: 'var(--sidebar)', borderBottom: '1px solid #1A1A1A' }}>
          <span style={{ color: 'var(--muted-foreground)', fontSize: 13 }}>{breadcrumb}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Search */}
            <div style={{ position: 'relative' }}>
              <input value={searchQ} onChange={e => handleSearch(e.target.value)}
                placeholder="Search..." 
                style={{ height: 34, width: 220, padding: '0 36px 0 12px', background: 'var(--card)', border: '1px solid #262626', borderRadius: 8, color: 'var(--foreground)', fontSize: 13, outline: 'none' }}
              />
              {searchQ && (
                <button onClick={() => { setSearchQ(''); setSearchResults(null); }}
                  style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', display: 'flex' }}>
                  <X size={14} />
                </button>
              )}
              {searchResults !== null && (
                <div style={{ position: 'absolute', top: 40, right: 0, width: 320, background: 'var(--card)', border: '1px solid #262626', borderRadius: 10, zIndex: 50, maxHeight: 300, overflowY: 'auto', padding: 8 }}>
                  {searching && <div style={{ color: 'var(--muted-foreground)', fontSize: 13, padding: '8px 12px' }}>Searching...</div>}
                  {!searching && (searchResults as Array<{ id: string; title?: string; name?: string; type?: string }>).length === 0 && (
                    <div style={{ color: 'var(--muted-foreground)', fontSize: 13, padding: '8px 12px' }}>No results for "{searchQ}"</div>
                  )}
                  {!searching && (searchResults as Array<{ id: string; title?: string; name?: string; type?: string; slug?: string }>).map(r => (
                    <button key={r.id} onClick={() => { navigate(`/projects/${r.slug}`); setSearchResults(null); setSearchQ(''); }}
                      style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', borderRadius: 8, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--foreground)', fontSize: 13 }}
                      onMouseOver={e => (e.currentTarget.style.background = 'var(--border)')}
                      onMouseOut={e => (e.currentTarget.style.background = 'transparent')}>
                      <div>{r.title ?? r.name}</div>
                      {r.type && <div style={{ color: 'var(--muted-foreground)', fontSize: 11 }}>{r.type}</div>}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* Bell */}
            <div ref={notifsRef} style={{ position: 'relative' }}>
              <button onClick={() => setShowNotifs(!showNotifs)}
                style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer', position: 'relative', borderRadius: 8 }}>
                <Bell size={17} style={{ color: 'var(--secondary-foreground)' }} />
                {unreadCount > 0 && (
                  <span style={{ position: 'absolute', top: 4, right: 4, width: 16, height: 16, background: '#FF4545', borderRadius: '50%', fontSize: 10, fontWeight: 700, color: 'var(--foreground)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              {showNotifs && (
                <div style={{ position: 'absolute', top: 42, right: 0, width: 320, background: 'var(--card)', border: '1px solid #262626', borderRadius: 10, zIndex: 50 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #1E1E1E' }}>
                    <span style={{ color: 'var(--foreground)', fontSize: 14, fontWeight: 600 }}>Notifications</span>
                    {unreadCount > 0 && <button onClick={markAllRead} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', fontSize: 12 }}>Mark all read</button>}
                  </div>
                  <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                    {notifications.length === 0 && <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--muted-foreground)', fontSize: 13 }}>No notifications yet</div>}
                    {notifications.map(n => (
                      <button key={n.id} onClick={() => markRead(n.id)}
                        style={{ display: 'block', width: '100%', textAlign: 'left', padding: '12px 16px', background: n.isRead ? 'transparent' : '#0D1A0D', border: 'none', borderBottom: '1px solid #1A1A1A', cursor: 'pointer' }}>
                        <div style={{ color: 'var(--foreground)', fontSize: 13, marginBottom: 2 }}>{n.title || n.body}</div>
                        <div style={{ color: 'var(--muted-foreground)', fontSize: 11 }}>{new Date(n.createdAt).toLocaleDateString()}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {/* Avatar */}
            <Link to={`/profile/${user?.username}`}
              style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: 'var(--secondary-foreground)', fontWeight: 600, textDecoration: 'none', overflow: 'hidden' }}>
              {user?.avatar ? <img src={user.avatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user?.name?.[0]?.toUpperCase() ?? '?'}
            </Link>
          </div>
        </header>

        {/* Page */}
        <main style={{ flex: 1, overflowY: 'auto' }}>
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  );
}
