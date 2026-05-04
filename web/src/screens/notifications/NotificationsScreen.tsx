import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Notif { id: string; type: 'reminder' | 'payment' | 'member'; title: string; body: string; time: string; unread: boolean; }

const MOCK: Notif[] = [
  { id: '1', type: 'reminder', title: 'Rappel de paiement',  body: 'Votre cotisation pour Épargne Famille est due dans 5 jours.',    time: 'Il y a 2h',  unread: true  },
  { id: '2', type: 'payment',  title: 'Paiement reçu',       body: 'Kofi Mensah a payé 25 000 FCFA pour Épargne Famille.',            time: 'Il y a 5h',  unread: true  },
  { id: '3', type: 'member',   title: 'Nouveau membre',      body: 'Awa Koné a rejoint Épargne Famille.',                             time: 'Hier',       unread: false },
  { id: '4', type: 'reminder', title: 'Rappel',               body: 'Cotisation Collègues Bureau due vendredi.',                       time: 'Hier',       unread: false },
];

function BellSvg() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
}
function CardSvg() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>;
}
function PeopleSvg() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
}

const ICONS = { reminder: <BellSvg />, payment: <CardSvg />, member: <PeopleSvg /> };

export default function NotificationsScreen() {
  const nav = useNavigate();
  const [notifs, setNotifs] = useState<Notif[]>(MOCK);

  function markRead(id: string) {
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '56px 24px 90px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
          <ArrowLeft size={24} color="var(--black)" />
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--black)' }}>Notifications</h1>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {notifs.map(n => (
          <div key={n.id} onClick={() => markRead(n.id)} style={{
            background: 'var(--card)', borderRadius: 'var(--r)',
            padding: '14px 16px', marginBottom: 10,
            display: 'flex', gap: 14, cursor: 'pointer',
            boxShadow: 'var(--shadow-sm)',
            borderLeft: n.unread ? '3.5px solid var(--green)' : '3.5px solid transparent',
            transition: 'border-color 0.25s',
          }}>
            {/* Icône */}
            <div style={{
              width: 40, height: 40, borderRadius: 12, flexShrink: 0,
              background: 'var(--green-lighter)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--green)',
            }}>
              {ICONS[n.type]}
            </div>

            {/* Texte */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--black)' }}>{n.title}</p>
                <span style={{ fontSize: 11, color: 'var(--gray3)', flexShrink: 0, marginLeft: 8 }}>{n.time}</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--gray2)', lineHeight: 1.45 }}>{n.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
