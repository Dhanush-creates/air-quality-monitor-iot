import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, History, Bell, Info, Wind } from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard',  path: '/' },
  { icon: History,         label: 'History',    path: '/history' },
  { icon: Bell,            label: 'Alerts',     path: '/alerts' },
  { icon: Info,            label: 'About',      path: '/about' },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] flex flex-col z-40"
      style={{ background: '#080c10', borderRight: '1px solid rgba(34,211,238,0.08)' }}>

      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="w-8 h-8 rounded-xl bg-cyan-400 flex items-center justify-center flex-shrink-0"
          style={{ boxShadow: '0 0 16px rgba(34,211,238,0.4)' }}>
          <Wind size={16} className="text-[#080c10]" />
        </div>
        <div>
          <span className="text-lg font-display font-bold">
            <span className="text-foreground">Air</span>
            <span className="text-cyan-400">Pulse</span>
          </span>
          <p className="text-[10px] font-mono text-muted-foreground -mt-0.5 tracking-wider">MONITOR v1.0</p>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-5 mb-4" style={{ height: 1, background: 'rgba(34,211,238,0.06)' }} />

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map(({ icon: Icon, label, path }) => {
          const isActive = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
          return (
            <NavLink key={path} to={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative group ${
                isActive ? 'text-cyan-400 bg-cyan-400/10' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
              }`}
              style={isActive ? { boxShadow: 'inset 3px 0 0 #22d3ee' } : {}}>
              <Icon size={17} className={isActive ? 'text-cyan-400' : 'text-muted-foreground group-hover:text-foreground'} />
              <span className="flex-1">{label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom — Guest badge */}
      <div className="px-4 pb-5 mt-auto">
        <div className="flex items-center gap-3 p-3 rounded-xl"
          style={{ background: '#0f1620', border: '1px solid rgba(34,211,238,0.08)' }}>
          <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 font-display font-bold text-sm"
            style={{ background: 'rgba(34,211,238,0.15)', border: '1px solid rgba(34,211,238,0.25)', color: '#22d3ee' }}>
            G
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground font-display">Guest</p>
            <p className="text-[10px] text-muted-foreground font-mono">Read-only access</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
