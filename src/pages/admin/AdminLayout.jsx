import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, ExternalLink, FileStack, FolderKanban, LayoutDashboard, LogIn, LogOut, Menu, PlaySquare, ScrollText, Settings, ShieldCheck, TrendingUp, Users, X,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Logo from '../../components/Logo.jsx';
import { Avatar, LoadingBlock } from '../../components/Ui.jsx';

const SECTIONS = [
  {
    title: 'Monitoring',
    items: [
      { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/admin/students', label: 'Registered Students', icon: Users },
      { to: '/admin/login-activity', label: 'Login Activity', icon: LogIn },
      { to: '/admin/live-activity', label: 'Live Activity', icon: Activity },
      { to: '/admin/progress', label: 'Student Progress', icon: TrendingUp },
    ],
  },
  {
    title: 'Content',
    items: [
      { to: '/admin/content', label: 'Content Management', icon: FolderKanban },
      { to: '/admin/videos', label: 'Video Studies', icon: PlaySquare },
      { to: '/admin/examinations', label: 'Examination Management', icon: FileStack },
    ],
  },
  {
    title: 'System',
    items: [
      { to: '/admin/settings', label: 'Admin Settings', icon: Settings },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
    ],
  },
];

const ALL_ITEMS = SECTIONS.flatMap((s) => s.items);

export default function AdminLayout() {
  const { admin, loading, logout } = useAdminAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  if (loading) return <LoadingBlock label="Verifying administrator access…" />;
  if (!admin) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  const active = [...ALL_ITEMS].sort((a, b) => b.to.length - a.to.length).find((i) => location.pathname === i.to || location.pathname.startsWith(`${i.to}/`));

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out of the Administrator Portal.');
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Administrator navigation">
        <div className="admin-sidebar-brand">
          <Logo size={38} to="/admin/dashboard" />
          <span className="admin-portal-tag">Administrator</span>
        </div>

        <nav className="admin-nav">
          {SECTIONS.map((section) => (
            <div key={section.title} className="admin-nav-section">
              <p className="admin-nav-title">{section.title}</p>
              {section.items.map((item) => (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}>
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-foot">
          <div className="admin-me">
            <Avatar name={admin.fullName} size="sm" />
            <div className="grow">
              <strong>{admin.fullName}</strong>
              <span>{admin.email}</span>
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm btn-block" onClick={handleLogout}>
            <LogOut size={15} /> Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="admin-sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />}

      <div className="admin-main">
        <header className="admin-topbar">
          <button type="button" className="admin-burger" onClick={() => setSidebarOpen((v) => !v)} aria-label="Toggle administrator navigation" aria-expanded={sidebarOpen}>
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="admin-topbar-title">
            <span className="admin-topbar-label">{active?.label || 'Administrator'}</span>
            <span className="admin-secure">
              <ShieldCheck size={13} /> Secure session
            </span>
          </div>
          <div className="admin-topbar-right">
            <Link to="/" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
              <ExternalLink size={14} /> <span className="hide-sm">View student site</span>
            </Link>
          </div>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
