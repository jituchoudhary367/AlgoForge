import { Outlet, Link, useLocation } from "react-router";
import { Home, FolderOpen, Search, FlaskConical, Tag, Users, Settings, Bell } from "lucide-react";

export function Layout() {
  const location = useLocation();

  const navItems = [
    { icon: Home, label: "Dashboard", path: "/" },
    { icon: FolderOpen, label: "My Projects", path: "/projects" },
    { icon: Search, label: "Explore", path: "/explore" },
    { icon: FlaskConical, label: "Experiments", path: "/experiments" },
    { icon: Tag, label: "Tags", path: "/tags" },
    { icon: Users, label: "Collaborations", path: "/collaborations" },
    { icon: Settings, label: "Settings", path: "/settings" },
  ];

  const getBreadcrumb = () => {
    if (location.pathname === "/") return "Dashboard";
    if (location.pathname === "/projects") return "My Projects";
    if (location.pathname === "/explore") return "Explore";
    if (location.pathname === "/experiments") return "Experiments";
    if (location.pathname === "/tags") return "Tags";
    if (location.pathname === "/collaborations") return "Collaborations";
    if (location.pathname === "/settings") return "Settings";
    if (location.pathname.includes("/theory")) return "My Projects / Support Vector Machine";
    if (location.pathname.includes("/code")) return "My Projects / Support Vector Machine";
    if (location.pathname.includes("/experiments")) return "My Projects / SVM / Experiments";
    return "Dashboard";
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0A0A0A' }}>
      {/* Sidebar */}
      <aside className="w-60 flex-shrink-0 flex flex-col" style={{ background: '#0D0D0D' }}>
        {/* Logo */}
        <div className="h-14 flex items-center px-6">
          <span className="text-white" style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: '20px' }}>
            AlgoForge
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center gap-3 h-10 px-3 rounded-md mb-1 transition-colors relative"
                style={{
                  background: isActive ? '#161616' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#606060',
                  fontFamily: 'DM Sans',
                  fontSize: '16px',
                  fontWeight: 400,
                }}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-0.5" style={{ background: '#FFFFFF' }} />
                )}
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="p-4 flex items-center gap-3" style={{ borderTop: '1px solid #262626' }}>
          <div className="w-8 h-8 rounded-full" style={{ background: '#262626' }} />
          <div className="flex-1">
            <div className="text-white text-sm" style={{ fontFamily: 'DM Sans', fontWeight: 500 }}>
              Alex Chen
            </div>
            <div className="text-xs" style={{ color: '#606060', fontFamily: 'DM Sans' }}>
              Data Scientist
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-14 flex-shrink-0 flex items-center justify-between px-6" style={{ background: '#0D0D0D', borderBottom: '1px solid #1E1E1E' }}>
          <div className="text-sm" style={{ color: '#A0A0A0', fontFamily: 'DM Sans' }}>
            {getBreadcrumb()}
          </div>

          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search..."
                className="h-8 w-64 px-3 rounded-lg outline-none text-sm"
                style={{
                  background: '#111111',
                  border: '1px solid #262626',
                  color: '#FFFFFF',
                  fontFamily: 'DM Sans',
                }}
              />
            </div>

            {/* Bell */}
            <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors">
              <Bell size={18} style={{ color: '#A0A0A0' }} />
            </button>

            {/* Avatar */}
            <div className="w-8 h-8 rounded-full" style={{ background: '#262626' }} />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
