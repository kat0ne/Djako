import { Home, Users, Bell, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const TABS = [
  { icon: Home,  label: 'Accueil',  path: '/' },
  { icon: Users, label: 'Groupes',  path: '/groups' },
  { icon: Bell,  label: 'Alertes',  path: '/notifications' },
  { icon: User,  label: 'Profil',   path: '/profile' },
];

const AUTH_PATHS = ['/login', '/otp', '/set-name'];

export default function BottomNav() {
  const location = useLocation();
  const nav = useNavigate();

  if (AUTH_PATHS.includes(location.pathname)) return null;

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 430,
      background: 'var(--card)',
      borderTop: '1px solid var(--border)',
      zIndex: 100,
    }}>
      <div style={{
        display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around',
        padding: '8px 8px 16px',
      }}>
        {TABS.map(tab => {
          const isActive = location.pathname === tab.path;
          const Icon = tab.icon;
          return (
            <button
              key={tab.path}
              onClick={() => nav(tab.path)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: 3, padding: '4px 12px', background: 'none', border: 'none',
                cursor: 'pointer', color: isActive ? 'var(--green)' : 'var(--gray3)',
                transition: 'color 0.15s',
              }}
            >
              <Icon size={22} strokeWidth={isActive ? 2.2 : 1.8} />
              <span style={{ fontSize: 10, fontWeight: 500 }}>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
