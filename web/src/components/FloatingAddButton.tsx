import { Plus } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const HIDDEN_PATHS = ['/login', '/otp', '/set-name', '/create-group'];

export default function FloatingAddButton() {
  const location = useLocation();
  const nav = useNavigate();

  if (HIDDEN_PATHS.includes(location.pathname)) return null;

  return (
    <button
      onClick={() => nav('/create-group')}
      style={{
        position: 'fixed',
        bottom: 36,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 200,
        width: 60, height: 60,
        borderRadius: '50%',
        background: 'var(--green)',
        color: '#fff',
        border: 'none',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 4px 20px rgba(22,128,61,0.50)',
        transition: 'transform 0.15s, box-shadow 0.15s',
      }}
      onMouseDown={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateX(-50%) scale(0.95)'; }}
      onMouseUp={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateX(-50%) scale(1)'; }}
    >
      <Plus size={28} strokeWidth={2.2} />
    </button>
  );
}
