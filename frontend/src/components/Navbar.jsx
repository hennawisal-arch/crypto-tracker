import { NavLink, useNavigate } from 'react-router-dom';
import { Activity, LayoutGrid, Bell, LogOut, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Portfolio', icon: Wallet },
  { to: '/markets', label: 'Markets', icon: LayoutGrid },
  { to: '/alerts', label: 'Alerts', icon: Bell },
];

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="border-b border-border bg-base/95 backdrop-blur sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <NavLink to="/" className="flex items-center gap-2 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet/15 text-violet">
              <Activity size={17} strokeWidth={2.4} />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-text">Pulse</span>
          </NavLink>

          {isAuthenticated && (
            <nav className="hidden sm:flex items-center gap-1">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-panel-raised text-text'
                        : 'text-text-dim hover:text-text hover:bg-panel'
                    }`
                  }
                >
                  <Icon size={15} />
                  {label}
                </NavLink>
              ))}
            </nav>
          )}
        </div>

        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-text-dim">
              {user?.name?.split(' ')[0]}
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium text-text-dim hover:text-coral hover:bg-coral/10 transition-colors"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <NavLink
              to="/login"
              className="px-3.5 py-1.5 rounded-md text-sm font-medium text-text-dim hover:text-text transition-colors"
            >
              Sign in
            </NavLink>
            <NavLink
              to="/register"
              className="px-3.5 py-1.5 rounded-md text-sm font-medium bg-violet text-base hover:bg-violet-dim transition-colors"
            >
              Get started
            </NavLink>
          </div>
        )}
      </div>

      {isAuthenticated && (
        <nav className="sm:hidden flex items-center gap-1 px-5 pb-2 -mt-1 overflow-x-auto">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium shrink-0 ${
                  isActive ? 'bg-panel-raised text-text' : 'text-text-dim'
                }`
              }
            >
              <Icon size={15} />
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
