import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Brain, ChevronDown, LogOut, User, MessageSquare, LayoutDashboard, Settings } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  const initials = (profile?.full_name || user?.email || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <nav className="sticky top-0 z-50 bg-ink-950/80 backdrop-blur-xl border-b border-ink-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="relative">
              <div className="absolute inset-0 bg-accent-500/30 blur-md rounded-lg group-hover:bg-accent-400/40 transition-all duration-300" />
              <div className="relative w-9 h-9 bg-gradient-to-br from-accent-500 to-accent-400 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-ink-950" />
              </div>
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Wano<span className="text-accent-400"> AI</span>
            </span>
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-1">
            <NavLink to="/dashboard" active={isActive('/dashboard')} icon={LayoutDashboard}>
              Dashboard
            </NavLink>
            <NavLink to="/chat" active={isActive('/chat')} icon={MessageSquare}>
              AI Study Chat
            </NavLink>
          </div>

          {/* Profile dropdown */}
          <div className="relative" ref={ref}>
            <button
              onClick={() => setOpen((o) => !o)}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-ink-800/60 transition-all duration-200"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-600 to-accent-400 flex items-center justify-center text-ink-950 text-sm font-bold">
                {initials}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-white leading-tight">
                  {profile?.full_name || 'User'}
                </p>
                <p className="text-xs text-gray-500 leading-tight truncate max-w-[160px]">
                  {user?.email}
                </p>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
              />
            </button>

            {open && (
              <div className="absolute right-0 mt-2 w-64 glass-card shadow-2xl shadow-black/50 p-2 animate-slide-down">
                {/* User info */}
                <div className="px-3 py-3 border-b border-ink-700/50 mb-1">
                  <p className="text-sm font-medium text-white truncate">
                    {profile?.full_name || 'User'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                </div>

                {/* Menu items */}
                <MenuItem to="/dashboard" icon={LayoutDashboard} onClick={() => setOpen(false)}>
                  Dashboard
                </MenuItem>
                <MenuItem to="/chat" icon={MessageSquare} onClick={() => setOpen(false)}>
                  AI Study Chat
                </MenuItem>
                <MenuItem to="/profile" icon={User} onClick={() => setOpen(false)}>
                  Profile
                </MenuItem>
                <div className="border-t border-ink-700/50 my-1" />
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-all duration-200"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function NavLink({
  to,
  active,
  icon: Icon,
  children,
}: {
  to: string;
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
        active
          ? 'bg-accent-500/10 text-accent-300'
          : 'text-gray-400 hover:text-white hover:bg-ink-800/60'
      }`}
    >
      <Icon className="w-4 h-4" />
      {children}
    </Link>
  );
}

function MenuItem({
  to,
  icon: Icon,
  children,
  onClick,
}: {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-ink-800/60 transition-all duration-200"
    >
      <Icon className="w-4 h-4" />
      {children}
    </Link>
  );
}
