import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Search, Menu, X, ChevronDown, LayoutDashboard, User, LogOut, BookOpen } from 'lucide-react';
import Logo from './Logo.jsx';
import SearchOverlay from './SearchOverlay.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useClickOutside } from '../lib/hooks.js';
import { Avatar } from './Ui.jsx';
import { firstName } from '../lib/format.js';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/subjects', label: 'Subjects' },
  { to: '/past-papers', label: 'Past Papers' },
  { to: '/revision-notes', label: 'Revision Notes' },
  { to: '/practice', label: 'Practice Questions' },
  { to: '/study-resources', label: 'Study Resources' },
  { to: '/videos', label: 'Video Studies' },
  { to: '/pricing', label: 'Donate' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useClickOutside(() => setMenuOpen(false), menuOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    toast.success('You have been signed out.');
    navigate('/');
  };

  return (
    <header className={`navbar${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container navbar-inner">
        <Logo size={40} />

        <nav className="nav-links" aria-label="Main navigation">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <button type="button" className="nav-icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search the site" title="Search">
            <Search size={19} />
          </button>

          {user ? (
            <div className="user-menu" ref={menuRef}>
              <button type="button" className="user-trigger" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-haspopup="menu">
                <Avatar name={user.fullName} size="sm" />
                <span className="user-trigger-name">{firstName(user.fullName)}</span>
                <ChevronDown size={15} style={{ transform: menuOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s ease' }} />
              </button>
              {menuOpen && (
                <div className="user-dropdown" role="menu">
                  <div className="user-dropdown-head">
                    <strong>{user.fullName}</strong>
                    <span>{user.email}</span>
                  </div>
                  <Link to="/dashboard" className="user-dropdown-item" role="menuitem">
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                  <Link to="/profile" className="user-dropdown-item" role="menuitem">
                    <User size={16} /> My profile
                  </Link>
                  <Link to="/practice" className="user-dropdown-item" role="menuitem">
                    <BookOpen size={16} /> Practice &amp; exams
                  </Link>
                  <button type="button" className="user-dropdown-item danger" onClick={handleLogout} role="menuitem">
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="nav-login">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm nav-signup">
                Sign Up
              </Link>
            </>
          )}

          <button type="button" className="nav-icon-btn nav-burger" onClick={() => setMobileOpen((v) => !v)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-panel">
          <nav className="mobile-links" aria-label="Mobile navigation">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `mobile-link${isActive ? ' active' : ''}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="mobile-actions">
            {user ? (
              <>
                <Link to="/dashboard" className="btn btn-primary btn-block">
                  <LayoutDashboard size={17} /> Go to dashboard
                </Link>
                <Link to="/profile" className="btn btn-secondary btn-block">
                  <User size={17} /> My profile
                </Link>
                <button type="button" className="btn btn-ghost btn-block" onClick={handleLogout}>
                  <LogOut size={17} /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-block">
                  Sign Up — it&apos;s free
                </Link>
                <Link to="/login" className="btn btn-secondary btn-block">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
