import { useState } from 'react';
import { ArrowLeft, Smartphone, Fingerprint, Phone, LogOut, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

function Toggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <div onClick={onChange} style={{
      width: 44, height: 26, borderRadius: 13, cursor: 'pointer', flexShrink: 0,
      background: value ? 'var(--green)' : 'var(--gray4)',
      position: 'relative', transition: 'background 0.25s',
    }}>
      <div style={{
        position: 'absolute', top: 3, left: value ? 21 : 3,
        width: 20, height: 20, borderRadius: '50%', background: '#fff',
        boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
        transition: 'left 0.25s',
      }} />
    </div>
  );
}

function Row({ icon, label, subtitle, chevron, toggle, danger, onClick }: {
  icon: React.ReactNode; label: string; subtitle?: string;
  chevron?: boolean; toggle?: boolean; danger?: boolean; onClick?: () => void;
}) {
  const [on, setOn] = useState(false);
  return (
    <button onClick={toggle ? undefined : onClick} style={{
      width: '100%', display: 'flex', alignItems: 'center', gap: 14,
      padding: '15px 16px', background: 'none', border: 'none',
      cursor: 'pointer', fontFamily: 'inherit',
      borderBottom: '1px solid var(--border)',
    }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: danger ? '#fee2e2' : 'var(--green-lighter)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: danger ? 'var(--red)' : 'var(--green)' }}>
        {icon}
      </div>
      <div style={{ flex: 1, textAlign: 'left' }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: danger ? 'var(--red)' : 'var(--black)' }}>{label}</p>
        {subtitle && <p style={{ fontSize: 12, color: 'var(--gray3)', marginTop: 2 }}>{subtitle}</p>}
      </div>
      {toggle && <Toggle value={on} onChange={() => setOn(v => !v)} />}
      {chevron && <ChevronRight size={16} color="var(--gray3)" />}
    </button>
  );
}

export default function SecurityScreen() {
  const nav = useNavigate();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '56px 24px 90px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 32 }}>
        <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
          <ArrowLeft size={24} color="var(--black)" />
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--black)' }}>Sécurité</h1>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>

        {/* Accès */}
        <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray3)', letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase' }}>Accès</p>
        <div style={{ background: 'var(--card)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', marginBottom: 20 }}>
          <Row icon={<Smartphone size={18} />} label="Code PIN" subtitle="Protéger l'app avec un code à 4 chiffres" toggle />
          <Row icon={<Fingerprint size={18} />} label="Biométrie" subtitle="Empreinte digitale ou Face ID" toggle />
          <div style={{ borderBottom: 'none' }}>
            <Row icon={<Phone size={18} />} label="Changer de numéro" subtitle="Modifier votre numéro de téléphone" chevron onClick={() => alert('Fonctionnalité disponible prochainement')} />
          </div>
        </div>

        {/* Appareils */}
        <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--gray3)', letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase' }}>Session</p>
        <div style={{ background: 'var(--card)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
          <div style={{ borderBottom: 'none' }}>
            <Row icon={<LogOut size={18} />} label="Déconnecter tous les appareils" subtitle="Mettre fin à toutes les sessions actives" danger chevron onClick={() => confirm('Déconnecter tous les appareils ?')} />
          </div>
        </div>

        <p style={{ fontSize: 12, color: 'var(--gray3)', textAlign: 'center', marginTop: 24, lineHeight: 1.6 }}>
          Djako utilise un chiffrement de bout en bout pour protéger vos données financières.
        </p>
      </motion.div>
    </div>
  );
}
