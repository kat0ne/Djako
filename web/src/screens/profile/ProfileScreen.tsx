import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Phone, Shield, HelpCircle, LogOut, ChevronRight, Share, Sparkles, X, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProfileScreen() {
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const [promoModal, setPromoModal] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoSuccess, setPromoSuccess] = useState(false);

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  function handleLogout() {
    if (confirm('Voulez-vous vous déconnecter ?')) {
      logout();
    }
  }

  function handleInvite() {
    const text = 'Rejoins-moi sur Djako, l\'app pour gérer tes tontines facilement ! 🤝';
    navigator.share?.({ text }).catch(() => {});
  }

  function handlePromo() {
    if (!promoCode.trim()) return;
    setTimeout(() => { setPromoSuccess(true); }, 600);
  }

  const MENU: { icon: React.ElementType; label: string; value?: string; onClick: () => void }[] = [
    { icon: Phone,      label: 'Numéro de téléphone', value: user?.phone ?? '', onClick: () => {} },
    { icon: Shield,     label: 'Sécurité',            onClick: () => nav('/profile/security') },
    { icon: HelpCircle, label: 'Aide & Support',       onClick: () => nav('/profile/help') },
  ];

  const EXTRA: { icon: React.ElementType; label: string; onClick: () => void }[] = [
    { icon: Share,    label: 'Inviter un ami à rejoindre Djako', onClick: handleInvite },
    { icon: Sparkles, label: 'Utiliser le code promotionnel',   onClick: () => setPromoModal(true) },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '56px 24px 90px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
        <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
          <ArrowLeft size={24} color="var(--black)" />
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--black)' }}>Profil</h1>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 32 }}
      >
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 26, fontWeight: 700, color: '#fff' }}>{initials}</span>
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--black)', marginBottom: 4 }}>{user?.name || 'Utilisateur'}</h2>
        <p style={{ fontSize: 14, color: 'var(--gray3)' }}>{user?.phone}</p>
      </motion.div>

      {/* Section principale */}
      <div style={{ background: 'var(--card)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', marginBottom: 12 }}>
        {MENU.map((item, i) => {
          const Icon = item.icon;
          return (
            <button key={i} onClick={item.onClick} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 14,
              padding: '15px 16px', background: 'none', border: 'none', cursor: 'pointer',
              borderBottom: i < MENU.length - 1 ? '1px solid var(--border)' : 'none',
              fontFamily: 'inherit',
            }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--green-lighter)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--green)', flexShrink: 0 }}>
                <Icon size={18} />
              </div>
              <span style={{ flex: 1, textAlign: 'left', fontWeight: 500, fontSize: 14, color: 'var(--black)' }}>{item.label}</span>
              {item.value
                ? <span style={{ fontSize: 13, color: 'var(--gray3)' }}>{item.value}</span>
                : <ChevronRight size={16} color="var(--gray3)" />
              }
            </button>
          );
        })}
      </div>

      {/* Section extra */}
      <div style={{ background: 'var(--card)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
        {EXTRA.map((item, i) => {
          const Icon = item.icon;
          return (
            <button key={i} onClick={item.onClick} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 14,
              padding: '15px 16px', background: 'none', border: 'none', cursor: 'pointer',
              borderBottom: i < EXTRA.length - 1 ? '1px solid var(--border)' : 'none',
              fontFamily: 'inherit',
            }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--green-lighter)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--green)', flexShrink: 0 }}>
                <Icon size={18} />
              </div>
              <span style={{ flex: 1, textAlign: 'left', fontWeight: 500, fontSize: 14, color: 'var(--black)' }}>{item.label}</span>
              <ChevronRight size={16} color="var(--gray3)" />
            </button>
          );
        })}
      </div>

      <button onClick={handleLogout} style={{
        width: '100%', marginTop: 24, padding: '16px 0',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        background: 'none', border: 'none', cursor: 'pointer',
        color: 'var(--red)', fontWeight: 600, fontSize: 15, fontFamily: 'inherit',
      }}>
        <LogOut size={18} /> Se déconnecter
      </button>

      {/* Modal code promo */}
      <AnimatePresence>
        {promoModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 300, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
            onClick={e => { if (e.target === e.currentTarget) { setPromoModal(false); setPromoSuccess(false); setPromoCode(''); } }}
          >
            <motion.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }}
              style={{ background: 'var(--card)', borderRadius: '24px 24px 0 0', padding: '28px 24px 40px', width: '100%', maxWidth: 430 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--black)' }}>Code promotionnel</h3>
                <button onClick={() => { setPromoModal(false); setPromoSuccess(false); setPromoCode(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                  <X size={22} color="var(--gray3)" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {promoSuccess ? (
                  <motion.div key="success" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0', gap: 12 }}
                  >
                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--green-lighter)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Check size={30} color="var(--green)" />
                    </div>
                    <p style={{ fontWeight: 700, fontSize: 17, color: 'var(--black)' }}>Code appliqué !</p>
                    <p style={{ fontSize: 13, color: 'var(--gray2)' }}>Votre avantage a été activé avec succès.</p>
                  </motion.div>
                ) : (
                  <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <p style={{ fontSize: 13, color: 'var(--gray2)', marginBottom: 16, lineHeight: 1.5 }}>
                      Entrez votre code pour débloquer des avantages exclusifs.
                    </p>
                    <input
                      value={promoCode} onChange={e => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="Ex: DJAKO25"
                      style={{ width: '100%', height: 52, padding: '0 16px', borderRadius: 14, background: 'var(--bg)', border: '2px solid var(--border)', outline: 'none', fontSize: 16, fontWeight: 700, fontFamily: 'inherit', letterSpacing: 2, boxSizing: 'border-box', marginBottom: 16, color: 'var(--black)' }}
                    />
                    <button onClick={handlePromo} disabled={!promoCode.trim()} style={{
                      width: '100%', height: 52, borderRadius: 14, background: 'var(--green)',
                      color: '#fff', border: 'none', fontWeight: 700, fontSize: 15, cursor: promoCode.trim() ? 'pointer' : 'not-allowed',
                      fontFamily: 'inherit', opacity: promoCode.trim() ? 1 : 0.5,
                    }}>
                      Valider le code
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
